import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { toCapitalizedName } from '@/lib/name';

export async function GET(req: NextRequest) {
  const websiteId = req.nextUrl.searchParams.get('websiteId');

  const site = websiteId
    ? await prisma.website.findFirst({
        where: { id: websiteId, status: 'PUBLISHED' },
      })
    : await prisma.website.findFirst({
        where: { status: 'PUBLISHED' },
        orderBy: { updatedAt: 'desc' },
      });

  const c = (site?.publishedContent as Record<string, unknown>) || {};

  const timelineSections = site
    ? await prisma.timelineSection.findMany({
        where: { websiteId: site.id },
        orderBy: { sortOrder: 'asc' },
        include: { photos: { orderBy: { sortOrder: 'asc' }, take: 1 } },
      })
    : [];

  const databaseTimeline = timelineSections.map((section) => ({
    id: section.id,
    month: section.month,
    date: section.date || '',
    title: section.title,
    description: section.description || '',
    tag: section.tag || '',
    imageUrl: section.photos[0]?.imageUrl || '',
  }));

  return NextResponse.json({
    event: {
      childName: toCapitalizedName(c.childName || c.celebrantName),
      turningAge: String(c.age || '1'),
      eventTitle: c.tagline || c.royalTitle || '1st Birthday Party',
      eventDate: c.eventDate || '2026-12-20',
      eventTime: c.eventTime || '17:00',
      timezone: c.timezone || '+05:30',
      venueName: c.venueName || '',
      venueAddress: c.venueAddress || '',
      venueCity: c.venueCity || '',
      venueMapUrl: c.googleMapsUrl || c.venueMapUrl || '',
      googleMapsUrl: c.googleMapsUrl || c.venueMapUrl || '',
      childPhotoUrl: c.childPhotoUrl || c.celebrantPhoto || '',
      hashtag: String(c.instagramHashtag || c.hashtag || '#birthday'),
      contactPhone: c.contactPhone || '',
      contactEmail: c.contactEmail || '',
      dressCode:
        c.dressCode ||
        'Pastel forest tones, sage, cream, or your cutest panda-inspired accents!',
      timeline:
        databaseTimeline.length > 0
          ? databaseTimeline
          : Array.isArray(c.timeline)
          ? c.timeline
          : [],
    },
  });
}
