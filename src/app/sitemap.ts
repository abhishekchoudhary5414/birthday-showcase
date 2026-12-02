import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://birthday.gracetechnologies.uk';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];

  try {
    const websites = await prisma.website.findMany({
      where: { publishedAt: { not: null } },
      select: { slug: true, kidSlug: true, updatedAt: true },
      take: 500,
    });

    const dynamicRoutes: MetadataRoute.Sitemap = websites.map((w) => ({
      url: `${BASE_URL}/${w.kidSlug || 'birthday'}/${w.slug}`,
      lastModified: w.updatedAt,
      changeFrequency: 'daily',
      priority: 0.8,
    }));

    return [...staticRoutes, ...dynamicRoutes];
  } catch {
    return staticRoutes;
  }
}
