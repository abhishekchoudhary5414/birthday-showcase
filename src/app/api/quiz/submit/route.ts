import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const websiteId = req.nextUrl.searchParams.get('websiteId');
  if (!websiteId) return NextResponse.json({ error: 'websiteId required' }, { status: 400 });

  const attempts = await prisma.quizAttempt.findMany({
    where: { websiteId, website: { userId: session.userId } },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ attempts });
}

export async function POST(req: NextRequest) {
  try {
    const { websiteId, guestName, email, phone, score, totalQuestions } = await req.json();
    if (!websiteId || !guestName) {
      return NextResponse.json({ error: 'websiteId and guestName are required' }, { status: 400 });
    }

    const attempt = await prisma.quizAttempt.create({
      data: {
        websiteId,
        guestName: String(guestName),
        email: email ? String(email) : null,
        phone: phone ? String(phone) : null,
        score: Number(score) || 0,
        totalQuestions: Number(totalQuestions) || 0,
      },
    });

    return NextResponse.json({ ok: true, attempt }, { status: 201 });
  } catch (err) {
    console.error('Quiz submit error:', err);
    return NextResponse.json({ error: 'Failed to save quiz score' }, { status: 500 });
  }
}
