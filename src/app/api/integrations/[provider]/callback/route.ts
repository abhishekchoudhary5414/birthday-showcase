import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { encryptToken } from '@/lib/encryption';
import { IntegrationProvider } from '@prisma/client';

const PROVIDER_MAP: Record<string, IntegrationProvider> = {
  'google-drive': 'GOOGLE_DRIVE',
  gmail: 'GMAIL',
  instagram: 'INSTAGRAM',
  youtube: 'YOUTUBE',
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  const { provider } = await params;
  const mapped = PROVIDER_MAP[provider];
  if (!mapped) {
    return NextResponse.json({ error: 'Unsupported provider' }, { status: 400 });
  }

  const code = req.nextUrl.searchParams.get('code');
  if (!code) {
    return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=missing_code', req.url));
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (provider === 'google-drive' || provider === 'gmail') {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri:
          provider === 'google-drive' && process.env.GOOGLE_REDIRECT_URI
            ? process.env.GOOGLE_REDIRECT_URI
            : provider === 'gmail' && process.env.GOOGLE_GMAIL_REDIRECT_URI
            ? process.env.GOOGLE_GMAIL_REDIRECT_URI
            : `${appUrl}/api/integrations/${provider}/callback`,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=oauth_failed', req.url));
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userInfo = await userRes.json();

    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { selectedWebsiteId: true },
    });
    const activeWebsite = await prisma.website.findFirst({
      where: dbUser?.selectedWebsiteId
        ? { id: dbUser.selectedWebsiteId, userId: session.userId }
        : { userId: session.userId },
      select: { id: true },
    });
    const websiteId = activeWebsite?.id || null;

    const existing = await prisma.oAuthIntegration.findFirst({
      where: { userId: session.userId, websiteId, provider: mapped },
    });

    if (existing) {
      await prisma.oAuthIntegration.update({
        where: { id: existing.id },
        data: {
          accountEmail: userInfo.email || null,
          encryptedAccessToken: encryptToken(tokenData.access_token),
          encryptedRefreshToken: tokenData.refresh_token
            ? encryptToken(tokenData.refresh_token)
            : undefined,
          tokenExpiresAt: tokenData.expires_in
            ? new Date(Date.now() + tokenData.expires_in * 1000)
            : null,
          isConnected: true,
        },
      });
    } else {
      await prisma.oAuthIntegration.create({
        data: {
          userId: session.userId,
          websiteId,
          provider: mapped,
          accountEmail: userInfo.email || null,
          encryptedAccessToken: encryptToken(tokenData.access_token),
          encryptedRefreshToken: tokenData.refresh_token
            ? encryptToken(tokenData.refresh_token)
            : null,
          tokenExpiresAt: tokenData.expires_in
            ? new Date(Date.now() + tokenData.expires_in * 1000)
            : null,
          isConnected: true,
        },
      });
    }
  } else if (provider === 'youtube') {
    const state = req.nextUrl.searchParams.get('state');
    const cookieState = req.cookies.get('youtube_oauth_state')?.value;
    if (!state || !cookieState || state !== cookieState) {
      return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=invalid_state', req.url));
    }

    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${appUrl}/api/integrations/youtube/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=oauth_failed', req.url));
    }

    const [userRes, channelsRes] = await Promise.all([
      fetch('https://www.googleapis.com/oauth2/v2/userinfo', { headers: { Authorization: `Bearer ${tokenData.access_token}` } }),
      fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: { Authorization: `Bearer ${tokenData.access_token}` } }),
    ]);
    const userInfo = await userRes.json();
    const channelsData = await channelsRes.json();
    const channel = channelsData.items?.[0];
    if (!channel) {
      return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=no_youtube_channel', req.url));
    }

    const dbUser = await prisma.user.findUnique({ where: { id: session.userId }, select: { selectedWebsiteId: true } });
    const website = await prisma.website.findFirst({
      where: dbUser?.selectedWebsiteId
        ? { id: dbUser.selectedWebsiteId, userId: session.userId }
        : { userId: session.userId },
      select: { id: true },
    });
    if (!website) {
      return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=no_website', req.url));
    }

    await prisma.oAuthIntegration.upsert({
      where: { userId_websiteId_provider: { userId: session.userId, websiteId: website.id, provider: 'YOUTUBE' } },
      update: {
        accountEmail: userInfo.email || null,
        accountName: channel.snippet?.title || null,
        encryptedAccessToken: encryptToken(tokenData.access_token, 'GOOGLE_TOKEN_ENCRYPTION_KEY'),
        encryptedRefreshToken: tokenData.refresh_token
          ? encryptToken(tokenData.refresh_token, 'GOOGLE_TOKEN_ENCRYPTION_KEY')
          : undefined,
        tokenExpiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
        scope: 'https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/userinfo.email',
        metadata: {
          channelId: channel.id,
          channelName: channel.snippet?.title || null,
          channelThumbnail: channel.snippet?.thumbnails?.default?.url || null,
        },
        isConnected: true,
      },
      create: {
        userId: session.userId,
        websiteId: website.id,
        provider: 'YOUTUBE',
        accountEmail: userInfo.email || null,
        accountName: channel.snippet?.title || null,
        encryptedAccessToken: encryptToken(tokenData.access_token, 'GOOGLE_TOKEN_ENCRYPTION_KEY'),
        encryptedRefreshToken: tokenData.refresh_token
          ? encryptToken(tokenData.refresh_token, 'GOOGLE_TOKEN_ENCRYPTION_KEY')
          : null,
        tokenExpiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
        scope: 'https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/userinfo.email',
        metadata: {
          channelId: channel.id,
          channelName: channel.snippet?.title || null,
          channelThumbnail: channel.snippet?.thumbnails?.default?.url || null,
        },
        isConnected: true,
      },
    });

    const response = NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&youtube=connected', req.url));
    response.cookies.delete('youtube_oauth_state');
    return response;
  }

  return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&connected=1', req.url));
}
