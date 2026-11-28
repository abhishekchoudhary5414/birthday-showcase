import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const websiteId = req.nextUrl.searchParams.get('websiteId');
  if (!websiteId) {
    return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });
  }

  const website = await prisma.website.findFirst({
    where: { id: websiteId, userId: session.userId },
  });
  if (!website) {
    return NextResponse.json({ error: 'Website not found' }, { status: 404 });
  }

  const guests = await prisma.guest.findMany({
    where: { websiteId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ guests });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { websiteId, name, email, phone, rsvpStatus, guestCount, dietPreference, message } = body;

    if (!websiteId || !name) {
      return NextResponse.json({ error: 'websiteId and name are required' }, { status: 400 });
    }

    const status =
      rsvpStatus === 'DECLINED'
        ? 'DECLINED'
        : rsvpStatus === 'PENDING'
        ? 'PENDING'
        : 'ATTENDING';

    const guest = await prisma.guest.create({
      data: {
        websiteId,
        name: String(name),
        email: email ? String(email) : null,
        phone: phone ? String(phone) : null,
        rsvpStatus: status,
        guestCount: Number(guestCount) || 1,
        dietPreference: dietPreference ? String(dietPreference) : null,
        message: message ? String(message) : null,
      },
    });

    return NextResponse.json({ ok: true, guest }, { status: 201 });
  } catch (err) {
    console.error('RSVP POST error:', err);
    return NextResponse.json({ error: 'Failed to save RSVP' }, { status: 500 });
  }
}
