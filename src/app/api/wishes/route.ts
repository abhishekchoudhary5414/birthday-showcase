import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const websiteId = req.nextUrl.searchParams.get('websiteId');
  if (websiteId) {
    const { getSession } = await import('@/lib/auth');
    const session = await getSession();
    if (session) {
      const owned = await prisma.website.findFirst({ where: { id: websiteId, userId: session.userId } });
      if (owned) {
        const wishes = await prisma.wish.findMany({
          where: { websiteId },
          orderBy: { createdAt: 'desc' },
          take: 200,
        });
        return NextResponse.json({ wishes: wishes.map((w) => ({ ...w, name: w.authorName, senderName: w.authorName })) });
      }
    }
  }

  const wishes = await prisma.wish.findMany({
    where: {
      isApproved: true,
      ...(websiteId ? { websiteId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return NextResponse.json({
    wishes: wishes.map((w) => ({
      ...w,
      name: w.authorName,
      senderName: w.authorName,
    })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { websiteId, authorName, name, relation, phone, avatar, message } = body;
    const site = websiteId
      ? await prisma.website.findUnique({ where: { id: websiteId } })
      : await prisma.website.findFirst({ where: { status: 'PUBLISHED' } });

    if (!site || !message) {
      return NextResponse.json({ error: 'Missing website or message' }, { status: 400 });
    }

    const wish = await prisma.wish.create({
      data: {
        websiteId: site.id,
        authorName: String(authorName || name || 'Guest'),
        relation: relation ? String(relation) : null,
        phone: phone ? String(phone) : null,
        avatar: avatar ? String(avatar) : '🐼',
        message: String(message),
        isApproved: false,
      },
    });
    return NextResponse.json(
      { ok: true, pendingApproval: true, wish: { ...wish, name: wish.authorName, senderName: wish.authorName } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Failed to save wish' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || '').trim();
    if (!id) return NextResponse.json({ error: 'Wish id is required' }, { status: 400 });

    const { getSession } = await import('@/lib/auth');
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (typeof body.isApproved === 'boolean') {
      const wish = await prisma.wish.findUnique({
        where: { id },
        include: { website: { select: { userId: true } } },
      });
      if (!wish || wish.website.userId !== session.userId) {
        return NextResponse.json({ error: 'Wish not found' }, { status: 404 });
      }

      const updated = await prisma.wish.update({
        where: { id },
        data: { isApproved: body.isApproved },
      });
      return NextResponse.json({ ok: true, wish: updated });
    }

    const wish = await prisma.wish.update({
      where: { id },
      data: { likes: { increment: 1 } },
    });
    return NextResponse.json({ ok: true, wish });
  } catch {
    return NextResponse.json({ error: 'Failed to update wish' }, { status: 500 });
  }
}
