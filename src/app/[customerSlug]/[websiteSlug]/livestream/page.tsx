import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import LivestreamClient from './LivestreamClient';
import { toCapitalizedName } from '@/lib/name';

function toEmbedUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtube.com')) {
      if (url.pathname.startsWith('/embed/')) return trimmed;
      const videoId = url.searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : trimmed;
    }
    if (url.hostname === 'youtu.be') {
      const videoId = url.pathname.replace(/^\//, '').split('/')[0];
      return videoId ? `https://www.youtube.com/embed/${videoId}` : trimmed;
    }
  } catch {
    return trimmed;
  }

  return trimmed;
}

export default async function PublicLivestreamPage({
  params,
}: {
  params: Promise<{ customerSlug: string; websiteSlug: string }>;
}) {
  const { customerSlug, websiteSlug } = await params;
  const website = await prisma.website.findFirst({
    where: {
      slug: websiteSlug,
      status: 'PUBLISHED',
      OR: [{ kidSlug: customerSlug }, { user: { customerSlug } }],
    },
    include: { theme: true },
  });

  if (!website) notFound();

  const content = (website.publishedContent || website.draftContent || {}) as Record<string, unknown>;
  const childName = toCapitalizedName(content.childName || content.celebrantName);
  const streamTitle = String(content.streamTitle || `${childName}'s Live Celebration`);
  const streamUrl = toEmbedUrl(String(content.liveStreamUrl || ''));

  return (
    <LivestreamClient
      websiteId={website.id}
      customerSlug={customerSlug}
      websiteSlug={websiteSlug}
      childName={childName}
      streamTitle={streamTitle}
      streamUrl={streamUrl}
      enabled={Boolean(content.enableLiveStream ?? content.isLiveStreamEnabled ?? content.liveStreamUrl)}
      eventDate={String(content.eventDate || '')}
      eventTime={String(content.eventTime || '')}
      venueName={String(content.venueName || '')}
      isBarbie={/barbie|princess/i.test(website.theme.slug)}
    />
  );
}
