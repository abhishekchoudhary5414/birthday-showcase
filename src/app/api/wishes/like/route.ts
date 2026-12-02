import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || '').trim();
    const action = body.action === 'unlike' ? 'unlike' : 'like';

    if (!id) {
      return NextResponse.json({ error: 'Wish ID is required' }, { status: 400 });
    }

    const wish = await prisma.wish.findUnique({ where: { id } });
    if (!wish) {
      return NextResponse.json({ error: 'Wish not found' }, { status: 404 });
    }

    if (!wish.isApproved) {
      return NextResponse.json({ error: 'This wish is awaiting approval' }, { status: 403 });
    }

    const updated = await prisma.wish.update({
      where: { id },
      data: {
        likes: action === 'like'
          ? { increment: 1 }
          : { decrement: wish.likes > 0 ? 1 : 0 },
      },
    });

    return NextResponse.json({ ok: true, likes: updated.likes });
  } catch (error) {
    console.error('Wish like error:', error);
    return NextResponse.json({ error: 'Failed to update wish like' }, { status: 500 });
  }
}
