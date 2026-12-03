import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { slugifyCustomerName } from '@/lib/auth';
import { getRazorpayClient } from '@/lib/payments';
import { getThemeDefinition } from '@/themes/registry';

const createOrderSchema = z.object({
  themeSlug: z.string().min(1),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  kidName: z.string().min(1).optional(),
  kidAge: z.number().int().min(1).max(120).optional(),
  provider: z.enum(['RAZORPAY']),
  currency: z.enum(['INR', 'USD', 'GBP', 'EUR', 'AED', 'AUD', 'SGD', 'CAD']).optional(),
});

async function generateNumberedKidSlug(kidName: string): Promise<string> {
  const base =
    kidName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20) || 'birthday';
  let num = 1;
  while (true) {
    const candidate = `${base}-${String(num).padStart(2, '0')}`;
    const exists = await prisma.user.findUnique({ where: { customerSlug: candidate } });
    if (!exists) return candidate;
    num += 1;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid checkout details' }, { status: 400 });
    }

    const { themeSlug, customerName, customerEmail, kidName, kidAge, provider, currency: requestedCurrency } = parsed.data;
    const normalizedEmail = customerEmail.toLowerCase().trim();

    const themeDef = getThemeDefinition(themeSlug);
    if (!themeDef) {
      return NextResponse.json({ error: 'Theme not found' }, { status: 404 });
    }

    // Ensure Theme record exists in DB
    const theme = await prisma.theme.upsert({
      where: { slug: themeDef.slug },
      update: {
        name: themeDef.name,
        tagline: themeDef.tagline,
        description: themeDef.description,
        priceInr: themeDef.priceInr,
        priceUsd: themeDef.priceUsd,
        previewImage: themeDef.previewImage,
        features: themeDef.features,
      },
      create: {
        slug: themeDef.slug,
        name: themeDef.name,
        tagline: themeDef.tagline,
        description: themeDef.description,
        priceInr: themeDef.priceInr,
        priceUsd: themeDef.priceUsd,
        previewImage: themeDef.previewImage,
        features: themeDef.features,
      },
    });

    // Find or create customer account
    let user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      const customerSlug = kidName
        ? await generateNumberedKidSlug(kidName)
        : slugifyCustomerName(customerName, normalizedEmail);
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name: customerName.trim(),
          customerSlug,
          role: 'CUSTOMER',
          isActive: false,
        },
      });
    }

    const currency = requestedCurrency === 'USD' ? 'USD' : 'INR';
    const amount = currency === 'USD' ? theme.priceUsd * 100 : theme.priceInr * 100;

    // Check for existing purchase
    const existingPurchase = await prisma.themePurchase.findUnique({
      where: {
        userId_themeId: {
          userId: user.id,
          themeId: theme.id,
        },
      },
    });

    if (existingPurchase) {
      return NextResponse.json({ error: 'Theme already purchased' }, { status: 400 });
    }

    if (provider === 'RAZORPAY') {
      const rzp = getRazorpayClient();
      if (!rzp) {
        const order = await prisma.order.create({
          data: {
            userId: user.id,
            themeId: theme.id,
            provider: 'RAZORPAY',
            providerOrderId: `sim_rzp_${Date.now()}`,
            amount,
            currency,
            status: 'PENDING',
            metadata: { kidName: kidName || customerName, kidAge: kidAge || 1 },
          },
        });
        return NextResponse.json({
          orderId: order.id,
          providerOrderId: order.providerOrderId,
          amount,
          currency,
          simulated: true,
        });
      }

      const rzpOrder = await rzp.orders.create({
        amount,
        currency,
        receipt: `rcpt_${Date.now()}`,
      });

      const order = await prisma.order.create({
        data: {
          userId: user.id,
          themeId: theme.id,
          provider: 'RAZORPAY',
          providerOrderId: rzpOrder.id,
          amount,
          currency,
          status: 'PENDING',
          metadata: { kidName: kidName || customerName, kidAge: kidAge || 1 },
        },
      });

      return NextResponse.json({
        orderId: order.id,
        providerOrderId: rzpOrder.id,
        amount,
        currency,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      });
    }

    return NextResponse.json({ error: 'Unsupported payment provider' }, { status: 400 });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const themeSlug = searchParams.get('themeSlug')?.trim();
    const email = searchParams.get('email')?.trim().toLowerCase();

    if (!themeSlug || !email) {
      return NextResponse.json({ error: 'Theme and email are required' }, { status: 400 });
    }

    const theme = await prisma.theme.findUnique({ where: { slug: themeSlug } });
    if (!theme) {
      return NextResponse.json({ owned: false });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, isActive: true },
    });

    if (!user) {
      return NextResponse.json({ owned: false });
    }

    const purchase = await prisma.themePurchase.findUnique({
      where: {
        userId_themeId: {
          userId: user.id,
          themeId: theme.id,
        },
      },
      include: {
        order: { select: { status: true } },
      },
    });

    return NextResponse.json({
      owned: Boolean(purchase),
      isActive: user.isActive,
      themeName: theme.name,
    });
  } catch (err) {
    console.error('Theme ownership check error:', err);
    return NextResponse.json({ error: 'Unable to check theme ownership' }, { status: 500 });
  }
}
