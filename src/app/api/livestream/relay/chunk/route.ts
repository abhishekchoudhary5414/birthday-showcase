import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { writeRtmpChunk } from '@/lib/rtmp-relay';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const websiteId = req.nextUrl.searchParams.get('websiteId') || '';
  if (!websiteId) return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });

  const arrayBuffer = await req.arrayBuffer();
  if (!arrayBuffer.byteLength) return NextResponse.json({ ok: true });

  const relayKey = `${session.userId}:${websiteId}`;
  const ok = writeRtmpChunk(relayKey, Buffer.from(arrayBuffer));
  if (!ok) {
    return NextResponse.json({ error: 'Relay is not active' }, { status: 409 });
  }

  return NextResponse.json({ ok: true });
}
