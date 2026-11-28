import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { fulfillOrderPurchase, verifyRazorpaySignature } from '@/lib/payments';

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  simulated: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid payment payload' }, { status: 400 });
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, simulated } =
      parsed.data;

    const isDevSim =
      simulated &&
      process.env.NODE_ENV !== 'production' &&
      !process.env.RAZORPAY_KEY_SECRET &&
      !process.env.RAZORPAY_SECRET_KEY_ID;

    if (!isDevSim) {
      const valid = verifyRazorpaySignature(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      );
      if (!valid) {
        return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
      }
    }

    const result = await fulfillOrderPurchase({
      orderId,
      providerPaymentId: razorpayPaymentId,
      providerSignature: razorpaySignature,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    const message = err instanceof Error ? err.message : 'Payment verification failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
