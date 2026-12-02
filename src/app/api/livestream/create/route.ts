import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createCustomerYouTubeBroadcast } from '@/lib/youtube-individual';
import { encryptStreamKey } from '@/lib/youtube';

const schema = z.object({
  websiteId: z.string().min(1),
  title: z.string().min(2).max(100),
  description: z.string().max(5000).optional().default(''),
  privacyStatus: z.enum(['public', 'unlisted', 'private']).default('public'),
  scheduledStartTime: z.string().datetime(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid livestream settings' }, { status: 400 });
  }

  const website = await prisma.website.findFirst({
    where: { id: parsed.data.websiteId, userId: session.userId },
  });
  if (!website) return NextResponse.json({ error: 'Birthday website not found' }, { status: 404 });

  const integration = await prisma.oAuthIntegration.findFirst({
    where: { userId: session.userId, websiteId: website.id, provider: 'YOUTUBE', isConnected: true },
  });
  if (!integration) {
    return NextResponse.json({ error: 'Connect your YouTube account before creating a livestream.' }, { status: 409 });
  }

  const metadata = integration.metadata as Record<string, unknown> | null;
  const scheduledStartTime = new Date(parsed.data.scheduledStartTime);
  if (Number.isNaN(scheduledStartTime.getTime())) {
    return NextResponse.json({ error: 'Invalid scheduled start time' }, { status: 400 });
  }

  try {
    const created = await createCustomerYouTubeBroadcast({
      userId: session.userId,
      websiteId: website.id,
      title: parsed.data.title,
      description: parsed.data.description,
      privacyStatus: parsed.data.privacyStatus,
      scheduledStartTime,
    });

    const livestream = await (prisma as any).livestream.create({
      data: {
        customerId: session.userId,
        eventId: website.id,
        connectedAccountId: integration.id,
        youtubeChannelId: String(metadata?.channelId || ''),
        youtubeBroadcastId: created.broadcastId,
        youtubeStreamId: created.streamId,
        youtubeVideoId: created.videoId,
        title: parsed.data.title,
        description: parsed.data.description,
        privacyStatus: parsed.data.privacyStatus,
        streamStatus: 'WAITING_FOR_BROADCAST',
        scheduledStartTime,
        ingestUrl: created.ingestUrl,
        encryptedStreamKey: encryptStreamKey(created.streamKey),
        enabled: true,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: session.userId,
        websiteId: website.id,
        action: 'YOUTUBE_LIVESTREAM_CREATED',
        details: { broadcastId: created.broadcastId, streamId: created.streamId },
      },
    });

    return NextResponse.json({
      livestream: {
        id: livestream.id,
        status: livestream.streamStatus,
        youtubeBroadcastId: livestream.youtubeBroadcastId,
        youtubeVideoId: livestream.youtubeVideoId,
        title: livestream.title,
      },
      publishing: {
        instruction: 'Open YouTube Live Control Room or a compatible encoder and publish to the stream created for this broadcast. The API does not access your camera directly.',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to create YouTube livestream';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
