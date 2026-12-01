import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE_NAME = 'bday_saas_session';

async function isAuthenticated(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const secret = new TextEncoder().encode(
      process.env.SESSION_SECRET || 'dev-session-secret-change-in-production'
    );
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const referer = req.headers.get('referer');
  if (pathname.startsWith('/api/') && referer) {
    try {
      const refererPath = new URL(referer).pathname;
      if (refererPath === '/preview' || refererPath.startsWith('/preview/')) {
        return NextResponse.json({}, { status: 200 });
      }
    } catch {
      // Invalid referer headers are ignored.
    }
  }

  const isPublicAdminRoute =
    pathname === '/admin/login' || pathname === '/admin/activate';

  if (pathname.startsWith('/admin') && !isPublicAdminRoute) {
    const authed = await isAuthenticated(req);
    if (!authed) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
  }

  if (pathname.startsWith('/superadmin') && pathname !== '/superadmin/login') {
    const authed = await isAuthenticated(req);
    if (!authed) {
      return NextResponse.redirect(new URL('/superadmin/login', req.url));
    }
  }

  const res = NextResponse.next();
  res.headers.set('X-Frame-Options', 'SAMEORIGIN');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return res;
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
