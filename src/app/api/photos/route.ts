import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const websiteId = req.nextUrl.searchParams.get('websiteId');
  const folder = req.nextUrl.searchParams.get('folder');
  const media = await prisma.media.findMany({
    where: {
      ...(websiteId ? { websiteId } : {}),
      ...(folder ? { folder } : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return NextResponse.json({
    success: true,
    photos: media.map((m) => ({
      id: m.id,
      fileName: m.fileName,
      name: m.fileName,
      url: m.url,
      proxyUrl: m.url,
      directUrl: m.url,
      source: m.source,
      targetSection: 'gallery',
    })),
  });
}
