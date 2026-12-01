import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { InstagramFeed } from '@/components/public/InstagramFeed';
import BarbieNavbar from '@/themes/barbie/components/Navbar';
import BarbieFooter from '@/themes/barbie/components/Footer';
import '@/themes/barbie/barbie-globals.css';
import { Navbar as PandaNavbar } from '@/themes/panda/components/Navbar';
import { Footer as PandaFooter } from '@/themes/panda/components/Footer';
import '@/themes/panda/panda-globals.css';

export default async function InstagramHashtagPage({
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
  const hashtag = String(content.instagramHashtag || content.hashtag || '#birthday');
  const baseHref = `/${customerSlug}/${websiteSlug}`;

  const isBarbieTheme = /barbie|princess/i.test(website.theme.slug);

  return (
    <main style={{ minHeight: '100vh', background: '#fffaf4' }}>
      {isBarbieTheme ? (
        <>
          <BarbieNavbar baseHref={baseHref} />
          {Boolean(content.enableInstagramFeed ?? true) && (
            <InstagramFeed hashtag={hashtag} baseHref={baseHref} themeSlug={website.theme.slug} fullPage limit={50} />
          )}
          <BarbieFooter />
        </>
      ) : (
        <>
          <PandaNavbar baseHref={baseHref} />
          <InstagramFeed hashtag={hashtag} baseHref={baseHref} themeSlug={website.theme.slug} fullPage limit={50} />
          <PandaFooter />
        </>
      )}
    </main>
  );
}
