import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export default async function PublicRsvpRoute({
  params,
  searchParams,
}: {
  params: Promise<{ customerSlug: string; websiteSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { customerSlug, websiteSlug } = await params;
  const query = await searchParams;

  const website = await prisma.website.findFirst({
    where: {
      slug: websiteSlug,
      status: 'PUBLISHED',
      OR: [{ kidSlug: customerSlug }, { user: { customerSlug } }],
    },
  });

  if (!website) notFound();

  const forwarded = new URLSearchParams();
  for (const key of ['name', 'fullName', 'title', 'email', 'phone', 'mobile', 'number', 'guestId']) {
    const value = query[key];
    if (typeof value === 'string' && value.trim()) {
      forwarded.set(key, value.trim());
    }
  }

  const suffix = forwarded.toString();
  redirect(`/${customerSlug}/${websiteSlug}${suffix ? `?${suffix}` : ''}#rsvp`);
}
