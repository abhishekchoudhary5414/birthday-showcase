import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const logs = await prisma.activityLog.findMany({
    where: { action: 'ENQUIRY' },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return NextResponse.json({
    enquiries: logs.map((l) => ({
      id: l.id,
      createdAt: l.createdAt,
      ...((l.details as Record<string, unknown>) || {}),
    })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, message, source = 'contact_form' } = body;
    if (!name || !message) {
      return NextResponse.json({ error: 'Name and message are required' }, { status: 400 });
    }

    const log = await prisma.activityLog.create({
      data: {
        action: 'ENQUIRY',
        details: {
          name: String(name).trim(),
          email: String(email || '').trim(),
          phone: String(phone || '').trim(),
          message: String(message).trim(),
          source: String(source),
        },
      },
    });

    return NextResponse.json({ ok: true, enquiry: log }, { status: 201 });
  } catch (err) {
    console.error('Enquiry error:', err);
    return NextResponse.json({ error: 'Failed to submit enquiry' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = typeof body?.id === 'string' ? body.id : '';
    const status = typeof body?.status === 'string' ? body.status : '';
    if (!id || !status) {
      return NextResponse.json({ error: 'id and status are required' }, { status: 400 });
    }

    const existing = await prisma.activityLog.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Enquiry not found' }, { status: 404 });
    }

    const details = (existing.details as Record<string, unknown>) || {};
    await prisma.activityLog.update({
      where: { id },
      data: {
        details: {
          ...details,
          status,
        },
      },
    });

    return NextResponse.json({ ok: true, status });
  } catch (err) {
    console.error('Enquiry status update error:', err);
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
  }
}
