import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function disconnectYouTube(userId: string, websiteId?: string | null) {
  await prisma.oAuthIntegration.updateMany({
    where: {
      userId,
      ...(websiteId ? { websiteId } : {}),
      provider: 'YOUTUBE' as any,
    },
    data: { isConnected: false, encryptedAccessToken: '', encryptedRefreshToken: null },
  });

  if ((prisma as any).connectedAccount) {
    await (prisma as any).connectedAccount.updateMany({
      where: { customerId: userId, provider: 'YOUTUBE' },
      data: { connectionStatus: 'DISCONNECTED', encryptedAccessToken: null, encryptedRefreshToken: null },
    });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const websiteId = req.nextUrl.searchParams.get('websiteId');
  await disconnectYouTube(session.userId, websiteId);

  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url));

  const dbUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { selectedWebsiteId: true },
  });
  await disconnectYouTube(session.userId, dbUser?.selectedWebsiteId);

  return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations', req.url));
}
