import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decryptToken } from '@/lib/encryption';

export async function GET(req: NextRequest) {
  const fileId = req.nextUrl.searchParams.get('id');
  if (!fileId) {
    return NextResponse.json({ error: 'Missing file id' }, { status: 400 });
  }

  try {
    const media = await prisma.media.findFirst({
      where: { externalId: fileId },
      select: { userId: true, mimeType: true },
    });

    if (media) {
      const driveConn = await prisma.oAuthIntegration.findFirst({
        where: {
          userId: media.userId,
          provider: 'GOOGLE_DRIVE',
          isConnected: true,
        },
      });

      if (driveConn?.isConnected && driveConn.encryptedAccessToken) {
        const accessToken = decryptToken(driveConn.encryptedAccessToken);
        const driveRes = await fetch(
          `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        if (driveRes.ok) {
          const buf = await driveRes.arrayBuffer();
          return new NextResponse(buf, {
            headers: {
              'Content-Type': driveRes.headers.get('content-type') || media.mimeType || 'image/webp',
              'Cache-Control': 'public, max-age=86400',
            },
          });
        }
      }
    }

    // Fallback to public Drive URL
    const fallbackRes = await fetch(`https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`);
    if (!fallbackRes.ok) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }
    const buf = await fallbackRes.arrayBuffer();
    return new NextResponse(buf, {
      headers: {
        'Content-Type': fallbackRes.headers.get('content-type') || 'image/webp',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (err) {
    console.error('Media proxy error:', err);
    return NextResponse.json({ error: 'Failed to load image' }, { status: 500 });
  }
}
