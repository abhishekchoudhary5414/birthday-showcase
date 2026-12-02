import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (!body.livestreamId) {
    return NextResponse.json(
      { error: 'Use POST /api/livestream/end with livestreamId.' },
      { status: 410 }
    );
  }

  const internal = await fetch(new URL('/api/livestream/end', req.url), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', cookie: req.headers.get('cookie') || '' },
    body: JSON.stringify({ livestreamId: body.livestreamId }),
  });
  const data = await internal.json();
  return NextResponse.json(data, { status: internal.status });
}
