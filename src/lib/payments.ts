import crypto from 'crypto';
import Razorpay from 'razorpay';
import Stripe from 'stripe';
import { prisma } from './prisma';
import { hashPassword } from './auth';
import { sendPurchaseWelcomeEmail } from './email';
import { getThemeDefinition } from '@/themes/registry';

export function getRazorpayClient(): Razorpay | null {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET_KEY_ID;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return null;
  return new Stripe(secretKey);
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET_KEY_ID;
  if (!secret) return false;
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  return expected === razorpaySignature;
}

export async function fulfillOrderPurchase(params: {
  orderId: string;
  providerPaymentId: string;
  providerSignature?: string;
  webhookEventId?: string;
  rawPayload?: unknown;
}) {
  // Idempotency check: if webhookEventId or providerPaymentId already processed, return early
  if (params.webhookEventId) {
    const existingEvent = await prisma.payment.findUnique({
      where: { webhookEventId: params.webhookEventId },
    });
    if (existingEvent) return { alreadyProcessed: true };
  }

  const existingPayment = await prisma.payment.findUnique({
    where: { providerPaymentId: params.providerPaymentId },
  });
  if (existingPayment) return { alreadyProcessed: true };

  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { user: true, theme: true },
  });

  if (!order) {
    throw new Error(`Order ${params.orderId} not found`);
  }

  await prisma.$transaction(
    async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'PAID' },
      });

      await tx.payment.create({
        data: {
          orderId: order.id,
          provider: order.provider,
          providerPaymentId: params.providerPaymentId,
          providerSignature: params.providerSignature,
          amount: order.amount,
          currency: order.currency,
          status: 'CAPTURED',
          webhookEventId: params.webhookEventId,
          rawPayload: params.rawPayload ? (params.rawPayload as object) : undefined,
        },
      });

      // Grant theme access (upsert to prevent duplicate purchase error)
      await tx.themePurchase.upsert({
        where: {
          userId_themeId: {
            userId: order.userId,
            themeId: order.themeId,
          },
        },
        update: {},
        create: {
          userId: order.userId,
          themeId: order.themeId,
          orderId: order.id,
        },
      });

      await tx.activityLog.create({
        data: {
          userId: order.userId,
          action: 'THEME_PURCHASED',
          details: { themeId: order.themeId, themeSlug: order.theme.slug, orderId: order.id },
        },
      });
    },
    { timeout: 20000, maxWait: 10000 }
  );

  // Generate temporary password if user has not set a password yet
  let tempPassword: string | undefined;
  if (!order.user.passwordHash) {
    tempPassword = `Bday@${crypto.randomBytes(3).toString('hex')}`;
    const passwordHash = await hashPassword(tempPassword);
    await prisma.user.update({
      where: { id: order.userId },
      data: { passwordHash, isActive: true, mustChangePassword: true },
    });
  }

  // Auto-create & auto-publish website if not already created for this theme
  const themeDef = getThemeDefinition(order.theme.slug);
  const meta = (order.metadata as { kidName?: string; kidAge?: number } | null) || {};

  const generateWebsiteSlug = async () => {
    let sequence = 1;
    while (true) {
      const candidate = sequence === 1 ? order.theme.slug : `${order.theme.slug}-${sequence}`;
      const exists = await prisma.website.findFirst({
        where: { userId: order.userId, themeId: order.themeId, slug: candidate },
      });
      if (!exists) return candidate;
      sequence += 1;
    }
  };
  const defaultSlug = await generateWebsiteSlug();
  const defaultContent = {
    ...(themeDef?.defaultContent ?? {}),
    ...(meta.kidName ? { childName: meta.kidName, celebrantName: meta.kidName } : {}),
    ...(meta.kidAge ? { age: meta.kidAge } : {}),
  } as object;

  const generateKidSlug = async () => {
    if (!meta.kidName) return order.user.customerSlug;
    const base = meta.kidName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 20) || 'birthday';

    let sequence = 1;
    while (true) {
      const candidate = `${base}-${String(sequence).padStart(2, '0')}`;
      const accountMatch = await prisma.user.findUnique({ where: { customerSlug: candidate } });
      const ownedByCurrentUser = accountMatch?.id === order.userId;
      const websiteMatch = await prisma.website.findFirst({ where: { kidSlug: candidate } });
      if ((!accountMatch || ownedByCurrentUser) && !websiteMatch) return candidate;
      sequence += 1;
    }
  };

  const publicKidSlug = await generateKidSlug();

  const website = await prisma.website.create({
    data: {
      userId: order.userId,
      themeId: order.themeId,
      slug: defaultSlug,
      kidSlug: publicKidSlug,
      title: `${meta.kidName ? `${meta.kidName}'s ` : ''}${order.theme.name} Celebration`,
      status: 'PUBLISHED',
      draftContent: defaultContent,
      publishedContent: defaultContent,
      publishedAt: new Date(),
    },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const liveUrl = `${appUrl}/${publicKidSlug}/${website.slug}`;

  await sendPurchaseWelcomeEmail({
    userId: order.userId,
    toEmail: order.user.email,
    customerName: order.user.name,
    themeName: order.theme.name,
    orderId: order.id,
    tempPassword,
    liveUrl,
  });

  return { alreadyProcessed: false, liveUrl };
}
