import { NextRequest, NextResponse } from 'next/server';

export async function POST(_req: NextRequest) {
  return NextResponse.json(
    { error: 'Use POST /api/livestream/create for individual YouTube livestream creation.' },
    { status: 410 }
  );
}
