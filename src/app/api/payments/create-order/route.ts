import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { slugifyCustomerName } from '@/lib/auth';
import { getRazorpayClient, getStripeClient } from '@/lib/payments';
import { getThemeDefinition } from '@/themes/registry';

const createOrderSchema = z.object({
  themeSlug: z.string().min(1),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  kidName: z.string().min(1).optional(),
  kidAge: z.number().int().min(1).max(120).optional(),
  provider: z.enum(['RAZORPAY', 'STRIPE']),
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

    const { themeSlug, customerName, customerEmail, kidName, kidAge, provider } = parsed.data;
    const normalizedEmail = customerEmail.toLowerCase().trim();

    const themeDef = getThemeDefinition(themeSlug);
    if (!themeDef) {
      return NextResponse.json({ error: 'Theme not found' }, { status: 404 });
    }

    // Ensure Theme record exists in DB
    const theme = await prisma.theme.upsert({
      where: { slug: themeDef.slug },
      update: {},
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

    if (user) {
      const existingPurchase = await prisma.themePurchase.findFirst({
        where: { userId: user.id, themeId: theme.id },
      });
      if (existingPurchase) {
        return NextResponse.json(
          { error: 'This theme is already purchased with this email. You can purchase a different theme.' },
          { status: 409 }
        );
      }
    }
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

    const amount = provider === 'RAZORPAY' ? theme.priceInr * 100 : theme.priceUsd * 100;
    const currency = provider === 'RAZORPAY' ? 'INR' : 'USD';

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

    // STRIPE
    const stripe = getStripeClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    if (!stripe) {
      return NextResponse.json(
        { error: 'Stripe is not configured on this server.' },
        { status: 503 }
      );
    }

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        themeId: theme.id,
        provider: 'STRIPE',
        providerOrderId: `pending_stripe_${Date.now()}`,
        amount,
        currency,
        status: 'PENDING',
      },
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: normalizedEmail,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: theme.name, description: theme.tagline || undefined },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      metadata: { orderId: order.id },
      success_url: `${appUrl}/admin/login?purchased=1`,
      cancel_url: `${appUrl}/themes/${theme.slug}?cancelled=1`,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { providerOrderId: session.id },
    });

    return NextResponse.json({
      orderId: order.id,
      checkoutUrl: session.url,
    });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
