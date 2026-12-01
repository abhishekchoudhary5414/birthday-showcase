import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const websiteId = req.nextUrl.searchParams.get('websiteId');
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
      },
    });
    return NextResponse.json(
      { ok: true, wish: { ...wish, name: wish.authorName, senderName: wish.authorName } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Failed to save wish' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: 'Wish id is required' }, { status: 400 });
    }
    const wish = await prisma.wish.update({
      where: { id: String(id) },
      data: { likes: { increment: 1 } },
    });
    return NextResponse.json({ ok: true, wish });
  } catch {
    return NextResponse.json({ error: 'Failed to like wish' }, { status: 500 });
  }
}
