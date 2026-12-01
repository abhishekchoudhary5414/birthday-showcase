import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { GuestUploadsClient } from '@/components/public/GuestUploadsClient';

export default async function PublicWebsiteUploadsPage({
  params,
}: {
  params: Promise<{ customerSlug: string; websiteSlug: string }>;
}) {
  const { customerSlug, websiteSlug } = await params;

  const website = await prisma.website.findFirst({
    where: {
      slug: websiteSlug,
      OR: [
        { kidSlug: customerSlug },
        { user: { customerSlug } },
      ],
    },
    include: {
      theme: true,
    },
  });

  if (!website) notFound();

  const mediaAssets = await prisma.media.findMany({
    where: { websiteId: website.id, folder: 'uploads' },
    orderBy: { createdAt: 'desc' },
  });

  const content = (website.publishedContent || website.draftContent || {}) as Record<string, unknown>;
  const childName = String(content.childName || content.celebrantName || 'Birthday Star');

  return (
    <GuestUploadsClient
      websiteId={website.id}
      websiteTitle={website.title}
      childName={childName}
      themeSlug={website.theme.slug}
      backHref={`/${customerSlug}/${websiteSlug}`}
      initialPhotos={mediaAssets.map((m) => ({
        id: m.id,
        url: m.url,
        caption: m.fileName,
        createdAt: m.createdAt.toISOString(),
      }))}
    />
  );
}
