import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface GiftRecord {
  id: string;
  name: string;
  price?: string;
  reserved?: boolean;
  reservedBy?: string;
  reservedEmail?: string;
  reservedAt?: string;
  [key: string]: unknown;
}

export async function POST(req: NextRequest) {
  try {
    const { websiteId, giftId, guestName, guestEmail } = await req.json();
    if (!websiteId || !giftId || !guestName) {
      return NextResponse.json(
        { error: 'websiteId, giftId, and guestName are required' },
        { status: 400 }
      );
    }

    const website = await prisma.website.findUnique({ where: { id: websiteId } });
    if (!website) {
      return NextResponse.json({ error: 'Website not found' }, { status: 404 });
    }

    const updateList = (content: Record<string, unknown> | null) => {
      const c = content || {};
      const gifts = (c.gifts as GiftRecord[]) || [];
      const updated = gifts.map((g) =>
        g.id === giftId
          ? {
              ...g,
              reserved: true,
              reservedBy: String(guestName),
              reservedEmail: guestEmail ? String(guestEmail) : '',
              reservedAt: new Date().toISOString(),
            }
          : g
      );
      return { ...c, gifts: updated };
    };

    const nextDraft = updateList(website.draftContent as Record<string, unknown> | null);
    const nextPub = updateList(website.publishedContent as Record<string, unknown> | null);

    await prisma.website.update({
      where: { id: websiteId },
      data: {
        draftContent: nextDraft as object,
        publishedContent: nextPub as object,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Gift reserve error:', err);
    return NextResponse.json({ error: 'Failed to reserve gift' }, { status: 500 });
  }
}
