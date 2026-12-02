import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { encryptToken } from '@/lib/encryption';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const cookieState = req.cookies.get('youtube_oauth_state')?.value;

  if (!code) {
    return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=missing_code', req.url));
  }

  if (cookieState && state && cookieState !== state) {
    return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=invalid_state', req.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const redirectUri = process.env.YOUTUBE_REDIRECT_URI || `${appUrl}/api/integrations/youtube/callback`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=missing_oauth_config', req.url));
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=oauth_failed', req.url));
    }

    const [channelRes, userInfoRes] = await Promise.all([
      fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }),
      fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }),
    ]);

    const channels = await channelRes.json().catch(() => ({}));
    const userInfo = await userInfoRes.json().catch(() => ({}));
    const channel = channels.items?.[0];

    if ((prisma as any).connectedAccount) {
      await (prisma as any).connectedAccount.upsert({
        where: {
          customerId_provider: {
            customerId: session.userId,
            provider: 'YOUTUBE',
          },
        },
        update: {
          accountEmail: userInfo.email || null,
          channelId: channel?.id || null,
          channelName: channel?.snippet?.title || null,
          channelThumbnail: channel?.snippet?.thumbnails?.default?.url || null,
          encryptedAccessToken: encryptToken(tokenData.access_token),
          ...(tokenData.refresh_token
            ? { encryptedRefreshToken: encryptToken(tokenData.refresh_token) }
            : {}),
          tokenExpiresAt: tokenData.expires_in
            ? new Date(Date.now() + tokenData.expires_in * 1000)
            : null,
          connectionStatus: 'CONNECTED',
        },
        create: {
          customerId: session.userId,
          provider: 'YOUTUBE',
          accountEmail: userInfo.email || null,
          channelId: channel?.id || null,
          channelName: channel?.snippet?.title || null,
          channelThumbnail: channel?.snippet?.thumbnails?.default?.url || null,
          encryptedAccessToken: encryptToken(tokenData.access_token),
          encryptedRefreshToken: tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
          tokenExpiresAt: tokenData.expires_in
            ? new Date(Date.now() + tokenData.expires_in * 1000)
            : null,
          connectionStatus: 'CONNECTED',
        },
      });
    }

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
    const existingOAuth = await prisma.oAuthIntegration.findFirst({
      where: {
        userId: session.userId,
        websiteId: activeWebsite?.id || null,
        provider: 'YOUTUBE' as any,
      },
    });
    if (existingOAuth) {
      await prisma.oAuthIntegration.update({
        where: { id: existingOAuth.id },
        data: {
          accountEmail: channel?.snippet?.title || userInfo.email || null,
          encryptedAccessToken: encryptToken(tokenData.access_token),
          ...(tokenData.refresh_token
            ? { encryptedRefreshToken: encryptToken(tokenData.refresh_token) }
            : {}),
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
          websiteId: activeWebsite?.id || null,
          provider: 'YOUTUBE' as any,
          accountEmail: channel?.snippet?.title || userInfo.email || null,
          encryptedAccessToken: encryptToken(tokenData.access_token),
          encryptedRefreshToken: tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
          tokenExpiresAt: tokenData.expires_in
            ? new Date(Date.now() + tokenData.expires_in * 1000)
            : null,
          isConnected: true,
        },
      });
    }

    const response = NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&connected=1', req.url));
    response.cookies.delete('youtube_oauth_state');
    return response;
  } catch (err) {
    console.error('YouTube OAuth callback error:', err);
    return NextResponse.redirect(new URL('/admin/dashboard?tab=integrations&error=oauth_failed', req.url));
  }
}
