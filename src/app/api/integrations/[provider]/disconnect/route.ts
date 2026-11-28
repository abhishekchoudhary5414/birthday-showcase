import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { IntegrationProvider } from '@prisma/client';

const PROVIDER_MAP: Record<string, IntegrationProvider> = {
  'google-drive': 'GOOGLE_DRIVE',
  gmail: 'GMAIL',
  instagram: 'INSTAGRAM',
};

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { provider } = await params;
  const mapped = PROVIDER_MAP[provider];
  if (!mapped) return NextResponse.json({ error: 'Invalid provider' }, { status: 400 });

  const dbUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { selectedWebsiteId: true },
  });
  await prisma.oAuthIntegration.updateMany({
    where: {
      userId: session.userId,
      websiteId: dbUser?.selectedWebsiteId || null,
      provider: mapped,
    },
    data: { isConnected: false },
  });

  return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations', req.url));
}
