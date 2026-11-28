import React from 'react';
import dynamicImport from 'next/dynamic';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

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

  const user = await prisma.user.findUnique({
    where: { customerSlug },
    select: { id: true },
  });
  if (!user) notFound();

  const website = await prisma.website.findFirst({
    where: {
      userId: user.id,
      slug: websiteSlug,
      status: 'PUBLISHED',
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

  if (website.theme.slug === 'panda-theme') {
    return <PandaRenderer content={content} websiteId={website.id} />;
  }

  return <BarbieRenderer content={content} websiteId={website.id} />;
}
