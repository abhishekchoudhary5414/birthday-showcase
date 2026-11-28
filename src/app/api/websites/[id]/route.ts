import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const website = await prisma.website.findFirst({
    where: { id, userId: session.userId },
    include: { theme: true, user: { select: { customerSlug: true } } },
  });

  if (!website) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ website });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const website = await prisma.website.findFirst({
    where: { id, userId: session.userId },
  });
  if (!website) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json();
  const { action, draftContent, title, slug } = body;

  if (action === 'PUBLISH') {
    const updated = await prisma.website.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedContent: (draftContent ?? website.draftContent) as object,
        draftContent: (draftContent ?? website.draftContent) as object,
        publishedAt: new Date(),
      },
    });
    await prisma.activityLog.create({
      data: { userId: session.userId, websiteId: id, action: 'WEBSITE_PUBLISHED' },
    });
    return NextResponse.json({ website: updated });
  }

  if (action === 'UNPUBLISH') {
    const updated = await prisma.website.update({
      where: { id },
      data: { status: 'DRAFT' },
    });
    return NextResponse.json({ website: updated });
  }

  // Handle slug change safely with redirect record
  if (slug && slug !== website.slug) {
    const conflict = await prisma.website.findUnique({
      where: {
        userId_themeId_slug: {
          userId: session.userId,
          themeId: website.themeId,
          slug,
        },
      },
    });
    if (conflict) {
      return NextResponse.json({ error: 'Slug already in use' }, { status: 409 });
    }
    await prisma.websiteSlugRedirect.upsert({
      where: {
        userId_themeId_oldSlug: {
          userId: session.userId,
          themeId: website.themeId,
          oldSlug: website.slug,
        },
      },
      update: { newSlug: slug },
      create: {
        userId: session.userId,
        themeId: website.themeId,
        oldSlug: website.slug,
        newSlug: slug,
        websiteId: id,
      },
    });
  }

  const updated = await prisma.website.update({
    where: { id },
    data: {
      ...(title ? { title } : {}),
      ...(slug ? { slug } : {}),
      ...(draftContent
        ? {
            draftContent: draftContent as object,
            publishedContent: draftContent as object,
            status: 'PUBLISHED',
            publishedAt: website.publishedAt ?? new Date(),
          }
        : {}),
    },
  });

  return NextResponse.json({ website: updated });
}
