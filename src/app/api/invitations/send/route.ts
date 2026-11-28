import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { websiteId, guestIds, subject, message } = await req.json();
    if (!websiteId || !Array.isArray(guestIds) || guestIds.length === 0) {
      return NextResponse.json({ error: 'websiteId and guestIds are required' }, { status: 400 });
    }

    const website = await prisma.website.findFirst({
      where: { id: websiteId, userId: session.userId },
      include: { user: { select: { customerSlug: true } } },
    });
    if (!website) {
      return NextResponse.json({ error: 'Website not found' }, { status: 404 });
    }

    const guests = await prisma.guest.findMany({
      where: { id: { in: guestIds }, websiteId },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const liveUrl = `${appUrl}/${website.user.customerSlug}/${website.slug}`;

    let sentCount = 0;
    for (const g of guests) {
      if (!g.email) continue;
      const html = `
        <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f9fafb;border-radius:12px;">
          <h2 style="color:#111827;">${subject || `You're Invited to ${website.title}!`}</h2>
          <p>Hi ${g.name},</p>
          <p>${message || 'You are cordially invited to our birthday celebration!'}</p>
          <p style="margin-top:20px;">
            <a href="${liveUrl}" style="display:inline-block;padding:12px 24px;background:#ec4899;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
              View Birthday Website &amp; RSVP
            </a>
          </p>
        </div>
      `;
      const res = await sendEmail({
        to: g.email,
        subject: subject || `You're Invited to ${website.title}!`,
        html,
        template: 'guest_invitation',
        userId: session.userId,
        websiteId: website.id,
      });
      if (res.ok) sentCount++;
    }

    return NextResponse.json({ ok: true, sentCount });
  } catch (err) {
    console.error('Send invitations error:', err);
    return NextResponse.json({ error: 'Failed to send invitations' }, { status: 500 });
  }
}
