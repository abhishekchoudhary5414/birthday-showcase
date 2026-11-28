import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const site = await prisma.website.findFirst({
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
      venueName: c.venueName || '',
      venueAddress: c.venueAddress || '',
      childPhotoUrl: c.childPhotoUrl || c.celebrantPhoto || '',
    },
  });
}
