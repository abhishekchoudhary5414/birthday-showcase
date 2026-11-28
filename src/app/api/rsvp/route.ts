import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('email')?.trim().toLowerCase();
  const websiteId = req.nextUrl.searchParams.get('websiteId');

  if (email) {
    if (!websiteId) {
      return NextResponse.json({ error: 'websiteId is required', exists: false }, { status: 400 });
    }

    const rsvp = await prisma.guest.findFirst({
      where: {
        websiteId,
        email: { equals: email, mode: 'insensitive' },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!rsvp) {
      return NextResponse.json({ exists: false, rsvp: null });
    }

    return NextResponse.json({
      exists: true,
      rsvp: {
        full_name: rsvp.name,
        attending: rsvp.rsvpStatus === 'ATTENDING' ? 'yes' : rsvp.rsvpStatus === 'DECLINED' ? 'no' : 'pending',
        guests_count: rsvp.guestCount,
        message: rsvp.message,
      },
    });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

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

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (normalizedEmail) {
      const existing = await prisma.guest.findFirst({
        where: {
          websiteId,
          email: { equals: normalizedEmail, mode: 'insensitive' },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (existing) {
        const attending = existing.rsvpStatus === 'ATTENDING' ? 'yes' : existing.rsvpStatus === 'DECLINED' ? 'no' : 'pending';
        return NextResponse.json(
          {
            isDuplicateEmail: true,
            fullName: existing.name,
            attending,
            guestsCount: existing.guestCount,
            error:
              attending === 'yes'
                ? `Warm greetings, ${existing.name}! This email is already confirmed with ${existing.guestCount} guest(s). Your RSVP is already on the guest list.`
                : `Thank you, ${existing.name}! This email is already recorded with your response unable to attend.`,
          },
          { status: 409 }
        );
      }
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
        email: normalizedEmail || null,
        phone: phone ? String(phone).trim() : null,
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
