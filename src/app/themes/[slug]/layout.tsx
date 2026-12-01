import type { Metadata } from 'next';
import { getThemeDefinition } from '@/themes/registry';

const ALIASES: Record<string, string> = {
  panda: 'panda-theme',
  barbie: 'barbie-theme',
  princess: 'barbie-theme',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSlug = ALIASES[slug] || slug;
  const theme = getThemeDefinition(resolvedSlug);

  if (!theme) {
    return { title: 'Theme Not Found', robots: { index: false, follow: false } };
  }

  const image = theme.previewImage.startsWith('http')
    ? theme.previewImage
    : theme.previewImage;

  return {
    title: theme.name,
    description: theme.description,
    alternates: { canonical: `/themes/${resolvedSlug}` },
    keywords: [theme.name, theme.tagline, 'birthday theme', 'personalized birthday website'],
    openGraph: {
      type: 'website',
      title: `${theme.name} | BirthdayShowcase`,
      description: theme.description,
      url: `/themes/${resolvedSlug}`,
      images: [{ url: image, width: 1200, height: 630, alt: theme.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${theme.name} | BirthdayShowcase`,
      description: theme.description,
      images: [image],
    },
  };
}

export default function ThemeDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
