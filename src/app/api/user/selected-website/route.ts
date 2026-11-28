import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { websiteId } = await req.json();
  if (!websiteId) {
    return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });
  }

  const website = await prisma.website.findFirst({
    where: { id: websiteId, userId: session.userId },
  });
  if (!website) {
    return NextResponse.json({ error: 'Website not found' }, { status: 404 });
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: { selectedWebsiteId: websiteId },
  });

  const res = NextResponse.json({ ok: true, selectedWebsiteId: websiteId });
  res.cookies.set('bday_selected_website', websiteId, {
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax',
  });
  return res;
}
