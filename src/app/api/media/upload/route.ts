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
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const websiteId = String(formData.get('websiteId') || '');
    const caption = String(formData.get('caption') || '');
    const folder = String(formData.get('folder') || '');

    if (!file || !websiteId) {
      return NextResponse.json({ error: 'File and websiteId are required' }, { status: 400 });
    }

    const website = await prisma.website.findFirst({
      where: { id: websiteId, userId: session.userId },
    });
    if (!website) {
      return NextResponse.json({ error: 'Website not found' }, { status: 404 });
    }

    const driveConn =
      (await prisma.oAuthIntegration.findFirst({
        where: {
          userId: session.userId,
          websiteId: website.id,
          provider: 'GOOGLE_DRIVE',
          isConnected: true,
        },
      })) ||
      (await prisma.oAuthIntegration.findFirst({
        where: {
          userId: session.userId,
          provider: 'GOOGLE_DRIVE',
          isConnected: true,
        },
      }));

    if (!driveConn || !driveConn.isConnected) {
      return NextResponse.json(
        { error: 'Please connect your Google Drive account in Connect Accounts first.' },
        { status: 400 }
      );
    }

    let accessToken: string;
    try {
      accessToken = decryptToken(driveConn.encryptedAccessToken);
    } catch (err) {
      console.error('Drive token decryption error:', err);
      return NextResponse.json(
        { error: 'Google Drive credentials need to be reconnected.', reconnectRequired: true },
        { status: 409 }
      );
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Multipart upload to Google Drive v3
    const boundary = '-------bday_saas_boundary_' + Date.now();
    const metadata = JSON.stringify({
      name: file.name,
      mimeType: file.type || 'image/webp',
    });

    const bodyParts = [
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`,
      `--${boundary}\r\nContent-Type: ${file.type || 'image/webp'}\r\n\r\n`,
    ];

    const multipartBody = Buffer.concat([
      Buffer.from(bodyParts[0], 'utf8'),
      Buffer.from(bodyParts[1], 'utf8'),
      buffer,
      Buffer.from(`\r\n--${boundary}--`, 'utf8'),
    ]);

    const uploadRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartBody,
      }
    );

    const driveFile = await uploadRes.json();
    if (!uploadRes.ok || !driveFile.id) {
      if (uploadRes.status === 401) {
        await prisma.oAuthIntegration.update({
          where: { id: driveConn.id },
          data: { isConnected: false },
        });
        return NextResponse.json(
          { error: 'Google Drive account is not connected or expired. Please connect in Connect Accounts.' },
          { status: 401 }
        );
      }
      return NextResponse.json(
        { error: driveFile.error?.message || 'Google Drive upload failed' },
        { status: 502 }
      );
    }

    // Make file readable by anyone with the link so it renders on the birthday website
    await fetch(`https://www.googleapis.com/drive/v3/files/${driveFile.id}/permissions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role: 'reader', type: 'anyone' }),
    });

    const publicImageUrl = `/api/media/proxy?id=${driveFile.id}`;

    const media = await prisma.media.create({
      data: {
        userId: session.userId,
        websiteId: website.id,
        fileName: file.name,
        mimeType: file.type || 'image/webp',
        sizeBytes: buffer.length,
        url: publicImageUrl,
        source: 'GOOGLE_DRIVE',
        externalId: driveFile.id,
        folder: folder || null,
      },
    });

    if (!folder || folder === 'gallery') {
      const existingGallery =
        ((website.draftContent as Record<string, unknown>)?.galleryImages as {
          url: string;
          caption?: string;
        }[]) || [];

      const updatedContent = {
        ...(website.draftContent as Record<string, unknown>),
        galleryImages: [...existingGallery, { url: publicImageUrl, caption }],
      };

      await prisma.website.update({
        where: { id: website.id },
        data: { draftContent: updatedContent as object },
      });
    }

    return NextResponse.json({ media, url: publicImageUrl });
  } catch (err) {
    console.error('Drive upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
