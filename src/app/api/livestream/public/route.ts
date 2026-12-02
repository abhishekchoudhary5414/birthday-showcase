import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const websiteId = req.nextUrl.searchParams.get('websiteId');
  const customerSlug = req.nextUrl.searchParams.get('customerSlug');
  const websiteSlug = req.nextUrl.searchParams.get('websiteSlug');

  if (!websiteId && !websiteSlug) {
    return NextResponse.json({ error: 'websiteId or websiteSlug is required', livestream: null }, { status: 400 });
  }

  const website = websiteId
    ? await prisma.website.findFirst({ where: { id: websiteId, status: 'PUBLISHED' } })
    : await prisma.website.findFirst({
        where: {
          slug: websiteSlug || undefined,
          status: 'PUBLISHED',
          ...(customerSlug ? { user: { customerSlug } } : {}),
        },
      });

  if (!website) return NextResponse.json({ livestream: null }, { status: 404 });

  const livestream = await (prisma as any).livestream.findFirst({
    where: { eventId: website.id, enabled: true },
    orderBy: { createdAt: 'desc' },
  });
  if (!livestream) return NextResponse.json({ livestream: null });

  return NextResponse.json({
    livestream: {
      status: livestream.streamStatus,
      scheduledAt: livestream.scheduledStartTime,
      youtubeVideoId: livestream.youtubeVideoId,
      replayUrl: livestream.showReplay ? livestream.replayUrl : null,
      showReplay: livestream.showReplay,
      viewerCount: livestream.viewerCount,
      startedAt: livestream.actualStartTime,
      endedAt: livestream.endedAt,
    },
  });
}
