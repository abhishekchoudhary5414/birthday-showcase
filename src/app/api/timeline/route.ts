import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const websiteId = req.nextUrl.searchParams.get('websiteId');
  if (!websiteId) {
    return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });
  }

  const session = await getSession();
  const website = await prisma.website.findFirst({
    where: session
      ? { id: websiteId, userId: session.userId }
      : { id: websiteId, status: 'PUBLISHED' },
    include: {
      timelineSections: {
        orderBy: { sortOrder: 'asc' },
        include: { photos: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });

  if (!website) {
    return NextResponse.json({ error: 'Website not found' }, { status: 404 });
  }

  const timeline = website.timelineSections.map((section) => ({
    id: section.id,
    month: section.month,
    date: section.date || '',
    title: section.title,
    description: section.description || '',
    tag: section.tag || '',
    imageUrl: section.photos[0]?.imageUrl || '',
  }));

  return NextResponse.json({ timeline });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { websiteId, timeline } = body as {
    websiteId: string;
    timeline: Array<{ month?: string; date?: string; title?: string; description?: string; tag?: string; imageUrl?: string }>;
  };

  if (!websiteId || !Array.isArray(timeline)) {
    return NextResponse.json({ error: 'websiteId and timeline are required' }, { status: 400 });
  }

  if (timeline.length > 5) {
    return NextResponse.json(
      { error: 'Maximum 5 timeline milestones are allowed.' },
      { status: 400 }
    );
  }

  const website = await prisma.website.findFirst({
    where: { id: websiteId, userId: session.userId },
  });
  if (!website) return NextResponse.json({ error: 'Website not found' }, { status: 404 });

  await prisma.$transaction(async (tx) => {
    await tx.timelinePhoto.deleteMany({ where: { websiteId } });
    await tx.timelineSection.deleteMany({ where: { websiteId } });

    for (let index = 0; index < timeline.length; index++) {
      const item = timeline[index];
      if (!item.title?.trim()) continue;

      const section = await tx.timelineSection.create({
        data: {
          websiteId,
          month: item.month?.trim() || `Month ${index + 1}`,
          date: item.date?.trim() || null,
          title: item.title.trim(),
          description: item.description?.trim() || null,
          tag: item.tag?.trim() || null,
          sortOrder: index,
        },
      });

      if (item.imageUrl?.trim()) {
        await tx.timelinePhoto.create({
          data: {
            websiteId,
            sectionId: section.id,
            imageUrl: item.imageUrl.trim(),
            caption: item.title.trim(),
            sortOrder: 0,
          },
        });
      }
    }

    await tx.website.update({
      where: { id: websiteId },
      data: {
        draftContent: {
          ...(website.draftContent as Record<string, unknown>),
          timeline,
        },
      },
    });
  });

  return NextResponse.json({ ok: true, timeline });
}
