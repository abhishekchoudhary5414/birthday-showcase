import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { selectedWebsiteId: true },
  });

  const activeWebsite = await prisma.website.findFirst({
    where: user?.selectedWebsiteId
      ? { id: user.selectedWebsiteId, userId: session.userId }
      : { userId: session.userId },
    select: { id: true },
  });

  const records = await prisma.oAuthIntegration.findMany({
    where: {
      userId: session.userId,
      websiteId: activeWebsite?.id || null,
    },
    select: {
      provider: true,
      accountEmail: true,
      isConnected: true,
    },
  });

  const ytAccount = (prisma as any).connectedAccount
    ? await (prisma as any).connectedAccount.findFirst({
        where: {
          customerId: session.userId,
          provider: 'YOUTUBE',
          connectionStatus: 'CONNECTED',
        },
      })
    : null;

  const integrations = [
    ...records,
    ...(ytAccount
      ? [
          {
            provider: 'YOUTUBE',
            accountEmail: ytAccount.channelName || ytAccount.accountEmail || 'Connected YouTube Channel',
            isConnected: true,
          },
        ]
      : []),
  ];

  return NextResponse.json({ integrations });
}
