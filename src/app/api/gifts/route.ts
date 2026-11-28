import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const site = await prisma.website.findFirst({
    where: { status: 'PUBLISHED' },
    orderBy: { updatedAt: 'desc' },
  });
  const gifts = ((site?.publishedContent as Record<string, unknown>)?.gifts as unknown[]) || [];
  return NextResponse.json({ gifts });
}
