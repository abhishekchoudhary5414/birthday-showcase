import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { email, newPassword } = await req.json();
    if (!email || !newPassword || String(newPassword).length < 6) {
      return NextResponse.json(
        { error: 'Valid email and new password (min 6 characters) are required' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        email: String(email).toLowerCase().trim(),
        role: 'SUPER_ADMIN',
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Super Admin account not found for this email' },
        { status: 404 }
      );
    }

    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return NextResponse.json({ ok: true, message: 'Password updated successfully. You can now sign in.' });
  } catch {
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
