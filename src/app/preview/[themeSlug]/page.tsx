import React from 'react';
import { notFound } from 'next/navigation';
import { getThemeDefinition } from '@/themes/registry';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { PandaRenderer } from '@/themes/panda/Renderer';
import { BarbieRenderer } from '@/themes/barbie/Renderer';

export default async function PreviewThemePage({
  params,
  searchParams,
}: {
  params: Promise<{ themeSlug: string }>;
  searchParams: Promise<{ websiteId?: string }>;
}) {
  const { themeSlug } = await params;
  const { websiteId } = await searchParams;
  const themeDef = getThemeDefinition(themeSlug);

  if (!themeDef) {
    notFound();
  }

  let content: Record<string, unknown> = themeDef.defaultContent;

  if (websiteId) {
    const session = await getSession();
    if (session) {
      const website = await prisma.website.findFirst({
        where: { id: websiteId, userId: session.userId },
      });
      if (website?.draftContent) {
        content = website.draftContent as Record<string, unknown>;
      }
    }
  }

  if (themeDef.slug === 'panda-theme') {
    return <PandaRenderer content={content} websiteId={websiteId} isPreview />;
  }

  return <BarbieRenderer content={content} websiteId={websiteId} isPreview />;
}
