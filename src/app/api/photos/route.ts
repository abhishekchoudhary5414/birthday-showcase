import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const media = await prisma.media.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return NextResponse.json({
    success: true,
    photos: media.map((m) => ({
      id: m.id,
      name: m.fileName,
      proxyUrl: m.url,
      directUrl: m.url,
      targetSection: 'gallery',
    })),
  });
}
