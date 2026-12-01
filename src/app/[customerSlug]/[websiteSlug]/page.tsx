import React from 'react';
import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { toCapitalizedName } from '@/lib/name';

const PandaRenderer = dynamicImport(() =>
  import('@/themes/panda/Renderer').then((m) => m.PandaRenderer)
);
const BarbieRenderer = dynamicImport(() =>
  import('@/themes/barbie/Renderer').then((m) => m.BarbieRenderer)
);

export const dynamic = 'force-dynamic';

export default async function ShortPublicWebsitePage({
  params,
}: {
  params: Promise<{ customerSlug: string; websiteSlug: string }>;
}) {
  const { customerSlug, websiteSlug } = await params;

  const website = await prisma.website.findFirst({
    where: {
      slug: websiteSlug,
      status: 'PUBLISHED',
      OR: [
        { kidSlug: customerSlug },
        { user: { customerSlug } },
      ],
    },
    select: {
      id: true,
      publishedContent: true,
      theme: { select: { slug: true } },
    },
  });

  if (!website || !website.publishedContent) {
    notFound();
  }

  // Non-blocking viewCount increment for faster page response
  void prisma.website
    .update({
      where: { id: website.id },
      data: { viewCount: { increment: 1 } },
    })
    .catch(() => {});

  const content = website.publishedContent as Record<string, unknown>;

  const celebrantName = toCapitalizedName(content.celebrantName || content.childName);
  const eventDate = String(content.eventDate || '');
  const eventTime = String(content.eventTime || '');
  const venueName = String(content.venueName || 'Birthday Venue');
  const venueAddress = String(content.venueAddress || 'Address shared with invited guests');
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const canonical = `${appUrl}/${customerSlug}/${websiteSlug}`;
  const eventStart = eventDate && eventTime ? `${eventDate}T${eventTime}:00` : undefined;

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Event',
        name: `${celebrantName}'s Birthday Celebration`,
        startDate: eventStart,
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: { '@type': 'Place', name: venueName, address: venueAddress },
        url: canonical,
        organizer: { '@type': 'Organization', name: 'BirthdayShowcase' },
        description: String(content.welcomeMessage || content.royalTitle || content.tagline || `Celebrate ${celebrantName}'s birthday.`),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'BirthdayShowcase', item: appUrl },
          { '@type': 'ListItem', position: 2, name: `${celebrantName}'s Birthday`, item: canonical },
        ],
      },
    ],
  };

  const renderer = website.theme.slug === 'panda-theme'
    ? <PandaRenderer content={content} websiteId={website.id} />
    : <BarbieRenderer content={content} websiteId={website.id} />;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      {renderer}
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ customerSlug: string; websiteSlug: string }>;
}): Promise<Metadata> {
  const { customerSlug, websiteSlug } = await params;
  const website = await prisma.website.findFirst({
    where: {
      slug: websiteSlug,
      status: 'PUBLISHED',
      OR: [{ kidSlug: customerSlug }, { user: { customerSlug } }],
    },
    select: {
      title: true,
      theme: { select: { name: true, slug: true } },
      publishedContent: true,
    },
  });

  if (!website) return { title: 'Birthday Website | BirthdayShowcase' };

  const content = (website.publishedContent || {}) as Record<string, unknown>;
  const celebrantName = toCapitalizedName(content.celebrantName || content.childName);
  const age = content.age ? ` — Turning ${String(content.age)}` : '';
  const seoTitle = String(content.seoTitle || `${celebrantName}'s Birthday${age}`);
  const seoDescription = String(content.seoDescription || `Join ${celebrantName}'s special celebration, view memories, RSVP, and leave wishes.`);
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const canonical = `${appUrl}/${customerSlug}/${websiteSlug}`;
  const image = String(content.celebrantPhoto || content.childPhotoUrl || '/themes/barbie/princess-aurelia.jpg');

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      url: canonical,
      title: seoTitle,
      description: seoDescription,
      siteName: 'BirthdayShowcase',
      images: [{ url: image.startsWith('http') ? image : `${appUrl}${image}`, width: 1200, height: 630, alt: seoTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seoTitle,
      description: seoDescription,
      images: [image.startsWith('http') ? image : `${appUrl}${image}`],
    },
    robots: { index: true, follow: true },
  };
}
