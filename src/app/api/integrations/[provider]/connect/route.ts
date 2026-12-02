import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import crypto from 'crypto';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  const { provider } = await params;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (provider === 'google-drive' || provider === 'gmail') {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return NextResponse.json(
        { error: 'GOOGLE_CLIENT_ID is not configured in .env' },
        { status: 503 }
      );
    }

    const redirectUri =
      provider === 'google-drive' && process.env.GOOGLE_REDIRECT_URI
        ? process.env.GOOGLE_REDIRECT_URI
        : provider === 'gmail' && process.env.GOOGLE_GMAIL_REDIRECT_URI
        ? process.env.GOOGLE_GMAIL_REDIRECT_URI
        : `${appUrl}/api/integrations/${provider}/callback`;
    const scope =
      provider === 'google-drive'
        ? 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email'
        : 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.email';

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', scope);
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    authUrl.searchParams.set('state', session.userId);

    return NextResponse.redirect(authUrl.toString());
  }

  if (provider === 'instagram') {
    const appId = process.env.INSTAGRAM_APP_ID;
    if (!appId) {
      return NextResponse.json(
        { error: 'INSTAGRAM_APP_ID is not configured in .env' },
        { status: 503 }
      );
    }

    const redirectUri =
      process.env.INSTAGRAM_REDIRECT_URI || `${appUrl}/api/integrations/instagram/callback`;
    const authUrl = new URL('https://api.instagram.com/oauth/authorize');
    authUrl.searchParams.set('client_id', appId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', 'instagram_basic');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('state', session.userId);

    return NextResponse.redirect(authUrl.toString());
  }

  if (provider === 'youtube') {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return NextResponse.json(
        { error: 'GOOGLE_CLIENT_ID is not configured in .env' },
        { status: 503 }
      );
    }

    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI || `${appUrl}/api/integrations/youtube/callback`;
    const state = crypto.randomUUID();
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set(
      'scope',
      'https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/userinfo.email'
    );
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    authUrl.searchParams.set('include_granted_scopes', 'true');
    authUrl.searchParams.set('state', state);

    const response = NextResponse.redirect(authUrl.toString());
    response.cookies.set('youtube_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 600,
    });
    return response;
  }

  return NextResponse.json({ error: 'Unsupported provider' }, { status: 400 });
}
