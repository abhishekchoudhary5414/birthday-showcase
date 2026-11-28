import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword, hashToken, setSessionCookie } from '@/lib/auth';

const activateSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = activateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const record = await prisma.activationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'Activation link is invalid or has expired' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, isActive: true },
      }),
      prisma.activationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      prisma.activityLog.create({
        data: { userId: record.userId, action: 'ACCOUNT_ACTIVATED' },
      }),
    ]);

    await setSessionCookie({
      userId: record.user.id,
      email: record.user.email,
      role: record.user.role,
      customerSlug: record.user.customerSlug,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Activation error:', err);
    return NextResponse.json({ error: 'Activation failed' }, { status: 500 });
  }
}
