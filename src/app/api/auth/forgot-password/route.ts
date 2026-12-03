import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword, hashToken } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

const sendSchema = z.object({
  action: z.literal('send'),
  email: z.string().email(),
});

const verifySchema = z.object({
  action: z.literal('verify'),
  email: z.string().email(),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits'),
});

const resetSchema = z.object({
  action: z.literal('reset'),
  email: z.string().email(),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action;

    if (action === 'send') {
      const parsed = sendSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Enter a valid email' }, { status: 400 });
      }

      const email = parsed.data.email.toLowerCase().trim();
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return NextResponse.json({ ok: true, message: 'If an account exists for this email, an OTP has been sent.' });
      }

      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const otpHash = hashToken(otp);

      await prisma.activationToken.deleteMany({
        where: { userId: user.id, type: 'PASSWORD_RESET', usedAt: null },
      });

      await prisma.activationToken.create({
        data: {
          userId: user.id,
          tokenHash: otpHash,
          type: 'PASSWORD_RESET',
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      });

      await sendEmail({
        to: email,
        subject: 'Your BirthdayShowcase password reset OTP',
        template: 'password_reset_otp',
        userId: user.id,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;background:#fffaf4;border-radius:18px;color:#3b2150">
            <h1 style="font-size:24px;margin:0 0 12px">Reset your password</h1>
            <p style="line-height:1.6">Use this one-time verification code to reset your BirthdayShowcase account password:</p>
            <div style="margin:24px 0;padding:18px;border-radius:14px;background:#ffffff;border:1px solid #eadfe6;text-align:center">
              <strong style="font-size:32px;letter-spacing:8px;color:#ff6b9d">${otp}</strong>
            </div>
            <p style="font-size:13px;color:#7a6788">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>
          </div>
        `,
      });

      return NextResponse.json({ ok: true, message: 'OTP sent successfully. Check your email.' });
    }

    if (action === 'verify') {
      const parsed = verifySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid OTP' }, { status: 400 });
      }

      const email = parsed.data.email.toLowerCase().trim();
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });

      const record = await prisma.activationToken.findUnique({
        where: { tokenHash: hashToken(parsed.data.otp) },
      });

      if (!record || record.userId !== user.id || record.type !== 'PASSWORD_RESET' || record.usedAt || record.expiresAt < new Date()) {
        return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
      }

      return NextResponse.json({ ok: true });
    }

    if (action === 'reset') {
      const parsed = resetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid reset details' }, { status: 400 });
      }

      const email = parsed.data.email.toLowerCase().trim();
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });

      const record = await prisma.activationToken.findUnique({
        where: { tokenHash: hashToken(parsed.data.otp) },
      });

      if (!record || record.userId !== user.id || record.type !== 'PASSWORD_RESET' || record.usedAt || record.expiresAt < new Date()) {
        return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
      }

      const passwordHash = await hashPassword(parsed.data.password);
      await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: { passwordHash, isActive: true, mustChangePassword: false },
        }),
        prisma.activationToken.update({
          where: { id: record.id },
          data: { usedAt: new Date() },
        }),
        prisma.activityLog.create({
          data: { userId: user.id, action: 'PASSWORD_RESET' },
        }),
      ]);

      return NextResponse.json({ ok: true, message: 'Password reset successfully. You can now sign in.' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Unable to process password reset' }, { status: 500 });
  }
}
