import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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
  return NextResponse.json({
    event: {
      childName: c.childName || c.celebrantName || 'Birthday Star',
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
      contactPhone: c.contactPhone || '',
      contactEmail: c.contactEmail || '',
      dressCode:
        c.dressCode ||
        'Pastel forest tones, sage, cream, or your cutest panda-inspired accents!',
    },
  });
}
