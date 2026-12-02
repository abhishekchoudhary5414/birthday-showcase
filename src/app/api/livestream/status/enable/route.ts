import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const schema = z.object({ websiteId: z.string().min(1), enabled: z.boolean(), showReplay: z.boolean().optional() });

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

  const website = await prisma.website.findFirst({
    where: { id: parsed.data.websiteId, userId: session.userId },
  });
  if (!website) return NextResponse.json({ error: 'Website not found' }, { status: 404 });

  const livestream = await (prisma as any).livestream.findFirst({
    where: { eventId: website.id, customerId: session.userId },
    orderBy: { createdAt: 'desc' },
  });

  if (!livestream) {
    return NextResponse.json({ ok: true, enabled: parsed.data.enabled, showReplay: parsed.data.showReplay ?? true });
  }

  const updated = await (prisma as any).livestream.update({
    where: { id: livestream.id },
    data: {
      enabled: parsed.data.enabled,
      showReplay: parsed.data.showReplay ?? livestream.showReplay,
    },
  });

  return NextResponse.json({ livestream: updated });
}