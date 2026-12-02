import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { decryptStreamKey } from '@/lib/youtube';
import { startRtmpRelay } from '@/lib/rtmp-relay';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const websiteId = typeof body?.websiteId === 'string' ? body.websiteId : '';
  if (!websiteId) return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });

  const livestream = await (prisma as any).livestream.findFirst({
    where: { eventId: websiteId, customerId: session.userId },
    orderBy: { createdAt: 'desc' },
  });

  if (!livestream || !livestream.rtmpIngestUrl || !livestream.encryptedStreamKey) {
    return NextResponse.json(
      { error: 'No active YouTube broadcast found. Click Start Livestream first.' },
      { status: 400 },
    );
  }

  let streamKey: string;
  try {
    streamKey = decryptStreamKey(livestream.encryptedStreamKey);
  } catch {
    return NextResponse.json({ error: 'Failed to decrypt YouTube stream key' }, { status: 500 });
  }

  const baseUrl = String(livestream.rtmpIngestUrl).replace(/\/$/, '');
  const rtmpTargetUrl = `${baseUrl}/${streamKey}`;
  const relayKey = `${session.userId}:${websiteId}`;

  startRtmpRelay(relayKey, rtmpTargetUrl);
  return NextResponse.json({ ok: true });
}
