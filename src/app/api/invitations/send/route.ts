import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { sendEmailViaGmail } from '@/lib/email';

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
      include: { user: { select: { customerSlug: true } }, theme: true },
    });
    if (!website) {
      return NextResponse.json({ error: 'Website not found' }, { status: 404 });
    }

    const guests = await prisma.guest.findMany({
      where: { id: { in: guestIds }, websiteId },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const websiteUrl = `${appUrl}/${website.user.customerSlug}/${website.slug}`;

    let sentCount = 0;
    let sendError = '';
    for (const g of guests) {
      if (!g.email) continue;
      const isPanda = /panda/i.test(website.theme.slug);
      const theme = isPanda
        ? { accent: '#2e7d32', dark: '#1b5e20', soft: '#f3f8f2', border: '#b7c9ae', symbol: '🐼', title: 'Panda Birthday Celebration' }
        : { accent: '#d81b60', dark: '#831843', soft: '#fff5f8', border: '#ecc7d5', symbol: '👑', title: 'Royal Princess Birthday Celebration' };
      const content = (website.draftContent || {}) as Record<string, unknown>;
      const childName = String(content.childName || content.celebrantName || website.title);
      const eventDate = String(content.eventDate || '');
      const eventTime = String(content.eventTime || '');
      const venueName = String(content.venueName || '');
      const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:28px;background:${theme.soft};border-radius:18px;border:1px solid ${theme.border};">
          <div style="text-align:center;margin-bottom:18px;font-size:42px;">${theme.symbol}</div>
          <h1 style="margin:0 0 8px;color:${theme.dark};text-align:center;font-size:26px;">${subject || `You're Invited to ${childName}'s Birthday!`}</h1>
          <p style="margin:0 0 18px;color:${theme.accent};text-align:center;font-weight:700;">${theme.title}</p>
          <div style="background:#ffffff;padding:20px;border-radius:14px;border:1px solid ${theme.border};">
            <p>Hi ${g.name},</p>
            <p style="line-height:1.7;color:#334155;">${message || 'You are cordially invited to our birthday celebration!'}</p>
            ${eventDate ? `<p style="margin:8px 0;"><strong>📅 Date:</strong> ${eventDate}</p>` : ''}
            ${eventTime ? `<p style="margin:8px 0;"><strong>⏰ Time:</strong> ${eventTime}</p>` : ''}
            ${venueName ? `<p style="margin:8px 0;"><strong>📍 Venue:</strong> ${venueName}</p>` : ''}
            <p style="text-align:center;margin-top:24px;">
              <a href="${websiteUrl}/rsvp?email=${encodeURIComponent(g.email)}&name=${encodeURIComponent(g.name)}" style="display:inline-block;padding:13px 26px;background:${theme.accent};color:#ffffff;text-decoration:none;border-radius:999px;font-weight:700;">
                View Birthday Website &amp; RSVP
              </a>
            </p>
          </div>
        </div>
      `;
      const res = await sendEmailViaGmail({
        to: g.email,
        subject: subject || `You're Invited to ${website.title}!`,
        html,
        template: 'guest_invitation',
        userId: session.userId,
        websiteId: website.id,
      });
      if (res.ok) sentCount++;
      else if (!sendError) sendError = res.error || '';
    }

    if (sentCount === 0 && sendError) {
      return NextResponse.json({ ok: false, sentCount: 0, error: sendError }, { status: 400 });
    }
    return NextResponse.json({ ok: true, sentCount, error: sendError });
  } catch (err) {
    console.error('Send invitations error:', err);
    return NextResponse.json({ error: 'Failed to send invitations' }, { status: 500 });
  }
}
