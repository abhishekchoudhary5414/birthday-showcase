import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const schema = z.object({
  websiteId: z.string().min(1),
  enabled: z.boolean(),
  showReplay: z.boolean().optional(),
  scheduledAt: z.string().optional(),
  title: z.string().optional(),
  youtubeVideoId: z.string().optional(),
});

function extractYouTubeId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/(?:v=|\/live\/|\/video\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : trimmed;
}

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

  const parsedSchedule = parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null;
  const validSchedule = parsedSchedule && !Number.isNaN(parsedSchedule.getTime()) ? parsedSchedule : undefined;
  const linkedVideoId = parsed.data.youtubeVideoId ? extractYouTubeId(parsed.data.youtubeVideoId) : undefined;

  if (!livestream) {
    if (linkedVideoId) {
      const created = await (prisma as any).livestream.create({
        data: {
          eventId: website.id,
          customerId: session.userId,
          enabled: true,
          showReplay: parsed.data.showReplay ?? true,
          title: parsed.data.title || 'Birthday Live Celebration',
          scheduledStartTime: validSchedule ?? new Date(),
          youtubeVideoId: linkedVideoId,
          youtubeBroadcastId: linkedVideoId,
          streamStatus: 'LIVE',
        },
      });
      return NextResponse.json({ livestream: created });
    }
    return NextResponse.json({ ok: true, enabled: parsed.data.enabled, showReplay: parsed.data.showReplay ?? true });
  }

  const updated = await (prisma as any).livestream.update({
    where: { id: livestream.id },
    data: {
      enabled: parsed.data.enabled,
      showReplay: parsed.data.showReplay ?? livestream.showReplay,
      ...(validSchedule ? { scheduledStartTime: validSchedule } : {}),
      ...(parsed.data.title ? { title: parsed.data.title } : {}),
      ...(linkedVideoId ? { youtubeVideoId: linkedVideoId, youtubeBroadcastId: linkedVideoId, streamStatus: 'LIVE', errorMessage: null } : {}),
    },
  });

  return NextResponse.json({ livestream: updated });
}