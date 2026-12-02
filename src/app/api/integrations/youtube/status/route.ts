import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const websiteId = req.nextUrl.searchParams.get('websiteId');
  if (!websiteId) return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });

  const website = await prisma.website.findFirst({ where: { id: websiteId, userId: session.userId } });
  if (!website) return NextResponse.json({ error: 'Website not found' }, { status: 404 });

  const integration = await prisma.oAuthIntegration.findFirst({
    where: { userId: session.userId, websiteId, provider: 'YOUTUBE', isConnected: true },
  });

  if (!integration) {
    return NextResponse.json({ connected: false, channel: null });
  }

  const metadata = integration.metadata as Record<string, unknown> | null;
  return NextResponse.json({
    connected: true,
    channel: {
      id: String(metadata?.channelId || ''),
      name: integration.accountName || String(metadata?.channelName || ''),
      thumbnail: String(metadata?.channelThumbnail || ''),
      email: integration.accountEmail || '',
    },
  });
}
