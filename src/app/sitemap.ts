import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');

  const websites = await prisma.website.findMany({
    where: { status: 'PUBLISHED' },
    select: {
      slug: true,
      kidSlug: true,
      updatedAt: true,
      user: { select: { customerSlug: true } },
    },
  });

  const publicPages = websites.map((website) => {
    const customerSlug = website.kidSlug || website.user.customerSlug;
    return {
      url: `${appUrl}/${customerSlug}/${website.slug}`,
      lastModified: website.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    };
  });

  return [
    { url: appUrl, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${appUrl}/theme`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${appUrl}/themes/panda-theme`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${appUrl}/themes/barbie-theme`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    ...publicPages,
  ];
}
