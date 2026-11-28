import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { decryptToken } from '@/lib/encryption';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const websiteId = String(body.websiteId || '');
    const imageUrl = String(body.imageUrl || '');

    if (!websiteId || !imageUrl) {
      return NextResponse.json(
        { error: 'websiteId and imageUrl are required' },
        { status: 400 }
      );
    }

    const website = await prisma.website.findFirst({
      where: { id: websiteId, userId: session.userId },
    });
    if (!website) {
      return NextResponse.json({ error: 'Website not found' }, { status: 404 });
    }

    await prisma.galleryPhoto.deleteMany({
      where: { websiteId, imageUrl },
    });

    const galleryImages = (
      (website.draftContent as Record<string, unknown> | null)?.galleryImages as
        | { url: string; caption?: string }[]
        | undefined
    ) || [];

    await prisma.website.update({
      where: { id: websiteId },
      data: {
        draftContent: {
          ...(website.draftContent as Record<string, unknown>),
          galleryImages: galleryImages.filter((image) => image.url !== imageUrl),
        },
      },
    });

    const media = await prisma.media.findFirst({
      where: { websiteId, url: imageUrl },
    });

    if (media?.externalId) {
      const driveConn = await prisma.oAuthIntegration.findFirst({
        where: {
          userId: session.userId,
          provider: 'GOOGLE_DRIVE',
          isConnected: true,
        },
      });

      if (driveConn?.encryptedAccessToken) {
        try {
          const accessToken = decryptToken(driveConn.encryptedAccessToken);
          await fetch(
            `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(media.externalId)}`,
            {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${accessToken}` },
            }
          );
        } catch (error) {
          console.warn('Could not delete Google Drive file:', error);
        }
      }

      await prisma.media.delete({ where: { id: media.id } });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Gallery delete error:', error);
    return NextResponse.json({ error: 'Failed to delete gallery image' }, { status: 500 });
  }
}
