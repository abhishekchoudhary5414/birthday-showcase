import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { endCustomerYouTubeBroadcast } from '@/lib/youtube-individual';

const schema = z.object({ livestreamId: z.string().min(1) });

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'livestreamId is required' }, { status: 400 });

  const livestream = await (prisma as any).livestream.findFirst({
    where: { id: parsed.data.livestreamId, customerId: session.userId },
  });
  if (!livestream) return NextResponse.json({ error: 'Livestream not found' }, { status: 404 });

  try {
    if (livestream.youtubeBroadcastId) {
      await endCustomerYouTubeBroadcast(session.userId, livestream.eventId, livestream.youtubeBroadcastId);
    }

    const ended = await (prisma as any).livestream.update({
      where: { id: livestream.id },
      data: {
        streamStatus: 'ENDED',
        endedAt: new Date(),
        enabled: false,
        replayUrl: livestream.youtubeVideoId
          ? `https://www.youtube.com/watch?v=${livestream.youtubeVideoId}`
          : null,
      },
    });

    return NextResponse.json({ livestream: ended });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to end livestream';
    await (prisma as any).livestream.update({
      where: { id: livestream.id },
      data: { streamStatus: 'FAILED', errorMessage: message },
    });
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
