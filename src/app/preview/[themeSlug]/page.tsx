import React from 'react';
import { notFound } from 'next/navigation';
import { getThemeDefinition } from '@/themes/registry';
import { PandaRenderer } from '@/themes/panda/Renderer';
import { BarbieRenderer } from '@/themes/barbie/Renderer';

export default async function PreviewThemePage({
  params,
}: {
  params: Promise<{ themeSlug: string }>;
  searchParams: Promise<{ websiteId?: string }>;
}) {
  const { themeSlug } = await params;
  const themeDef = getThemeDefinition(themeSlug);

  if (!themeDef) {
    notFound();
  }

  const content: Record<string, unknown> = themeDef.defaultContent;

  if (themeDef.slug === 'panda-theme') {
    return <PandaRenderer content={content} isPreview />;
  }

  return <BarbieRenderer content={content} isPreview />;
}
