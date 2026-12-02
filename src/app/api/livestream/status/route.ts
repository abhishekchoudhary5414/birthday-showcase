import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const websiteId = req.nextUrl.searchParams.get('websiteId');
  if (!websiteId) return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });

  const livestream = await (prisma as any).livestream.findFirst({
    where: { eventId: websiteId, customerId: session.userId },
    orderBy: { createdAt: 'desc' },
  });

  if (!livestream) return NextResponse.json({ livestream: null });

  return NextResponse.json({
    livestream: {
      id: livestream.id,
      enabled: livestream.enabled,
      status: livestream.streamStatus,
      scheduledAt: livestream.scheduledStartTime,
      title: livestream.title,
      privacyStatus: livestream.privacyStatus,
      youtubeVideoId: livestream.youtubeVideoId,
      youtubeBroadcastId: livestream.youtubeBroadcastId,
      replayUrl: livestream.showReplay ? livestream.replayUrl : null,
      viewerCount: livestream.viewerCount,
      errorMessage: livestream.errorMessage,
      startedAt: livestream.actualStartTime,
      endedAt: livestream.endedAt,
    },
  });
}
