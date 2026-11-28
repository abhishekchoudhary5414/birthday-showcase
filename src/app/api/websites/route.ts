import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { getThemeDefinition } from '@/themes/registry';

const createWebsiteSchema = z.object({
  themeId: z.string().min(1),
  title: z.string().min(2),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const websites = await prisma.website.findMany({
    where: { userId: session.userId },
    include: { theme: true },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ websites });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createWebsiteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { themeId, title, slug } = parsed.data;

    // Verify customer actually purchased this theme
    const purchase = await prisma.themePurchase.findUnique({
      where: {
        userId_themeId: {
          userId: session.userId,
          themeId,
        },
      },
      include: { theme: true },
    });

    if (!purchase && session.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'You have not purchased this theme' },
        { status: 403 }
      );
    }

    const theme =
      purchase?.theme || (await prisma.theme.findUnique({ where: { id: themeId } }));
    if (!theme) {
      return NextResponse.json({ error: 'Theme not found' }, { status: 404 });
    }

    const existingSlug = await prisma.website.findUnique({
      where: {
        userId_themeId_slug: {
          userId: session.userId,
          themeId,
          slug,
        },
      },
    });

    if (existingSlug) {
      return NextResponse.json(
        { error: 'A website with this URL slug already exists for this theme' },
        { status: 409 }
      );
    }

    const themeDef = getThemeDefinition(theme.slug);
    const defaultContent = themeDef?.defaultContent ?? {};

    const website = await prisma.website.create({
      data: {
        userId: session.userId,
        themeId,
        slug,
        title,
        status: 'DRAFT',
        draftContent: defaultContent as object,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: session.userId,
        websiteId: website.id,
        action: 'WEBSITE_CREATED',
        details: { slug, themeSlug: theme.slug },
      },
    });

    return NextResponse.json({ website }, { status: 201 });
  } catch (err) {
    console.error('Create website error:', err);
    return NextResponse.json({ error: 'Failed to create website' }, { status: 500 });
  }
}
