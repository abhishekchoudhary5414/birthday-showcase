import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const websiteId = req.nextUrl.searchParams.get('websiteId');

  if (!websiteId) {
    return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });
  }

  const website = await prisma.website.findFirst({
    where: { id: websiteId },
    include: {
      gallerySections: {
        include: {
          photos: { orderBy: { sortOrder: 'asc' }, take: 8 },
        },
        take: 1,
      },
    },
  });

  if (!website) {
    return NextResponse.json({ error: 'Website not found' }, { status: 404 });
  }

  const section = website.gallerySections[0];
  const content = website.publishedContent as Record<string, unknown> | null;

  return NextResponse.json({
    section: {
      badge: section?.badge || 'Memories in the Bamboo Forest',
      title: section?.title || 'Photo & Video Gallery',
      description:
        section?.description ||
        `Explore precious snapshots and captured laughter from ${content?.childName || 'Birthday Star'}'s first incredible year.`,
    },
    photos: (section?.photos || []).map((photo) => ({
      id: photo.id,
      title: photo.title || 'Gallery Photo',
      caption: photo.caption || '',
      imageUrl: photo.imageUrl,
      mediaType: photo.mediaType,
    })),
  });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { websiteId, section, photos } = body as {
    websiteId: string;
    section?: { badge?: string; title?: string; description?: string };
    photos?: Array<{ title?: string; caption?: string; imageUrl?: string; mediaType?: string }>;
  };

  if (!websiteId || !Array.isArray(photos)) {
    return NextResponse.json({ error: 'websiteId and photos are required' }, { status: 400 });
  }

  if (photos.length > 8) {
    return NextResponse.json(
      { error: 'Maximum 8 gallery images are allowed.' },
      { status: 400 }
    );
  }

  const website = await prisma.website.findFirst({
    where: { id: websiteId, userId: session.userId },
  });
  if (!website) return NextResponse.json({ error: 'Website not found' }, { status: 404 });

  await prisma.$transaction(async (tx) => {
    await tx.galleryPhoto.deleteMany({ where: { websiteId } });
    await tx.gallerySection.deleteMany({ where: { websiteId } });

    const gallerySection = await tx.gallerySection.create({
      data: {
        websiteId,
        badge: section?.badge?.trim() || 'Memories in the Bamboo Forest',
        title: section?.title?.trim() || 'Photo & Video Gallery',
        description: section?.description?.trim() || null,
      },
    });

    for (let index = 0; index < photos.length; index++) {
      const photo = photos[index];
      if (!photo.imageUrl?.trim()) continue;

      await tx.galleryPhoto.create({
        data: {
          websiteId,
          sectionId: gallerySection.id,
          title: photo.title?.trim() || null,
          caption: photo.caption?.trim() || null,
          imageUrl: photo.imageUrl.trim(),
          mediaType: photo.mediaType === 'VIDEO' ? 'VIDEO' : 'PHOTO',
          sortOrder: index,
        },
      });
    }

    await tx.website.update({
      where: { id: websiteId },
      data: {
        draftContent: {
          ...(website.draftContent as Record<string, unknown>),
          gallerySection: {
            badge: section?.badge?.trim() || 'Memories in the Bamboo Forest',
            title: section?.title?.trim() || 'Photo & Video Gallery',
            description: section?.description?.trim() || null,
          },
          galleryImages: photos
            .filter((photo) => photo.imageUrl?.trim())
            .slice(0, 8)
            .map((photo) => ({ url: photo.imageUrl?.trim(), caption: photo.caption?.trim() || '' })),
        },
      },
    });
  });

  return NextResponse.json({ ok: true, photos: photos.slice(0, 8) });
}
