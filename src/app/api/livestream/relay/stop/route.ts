import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { stopRtmpRelay } from '@/lib/rtmp-relay';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const websiteId = typeof body?.websiteId === 'string' ? body.websiteId : '';
  if (!websiteId) return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });

  const relayKey = `${session.userId}:${websiteId}`;
  stopRtmpRelay(relayKey);
  return NextResponse.json({ ok: true });
}
