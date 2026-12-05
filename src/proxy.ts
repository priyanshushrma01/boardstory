import { NextResponse, type NextRequest } from 'next/server';

/**
 * Optimistic gate for /admin: no session cookie → sign-in page. The real check (signature,
 * expiry, staff list) runs in every admin page and server action via requireStaff().
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const res =
    pathname !== '/admin/login' && !req.cookies.has('bs_admin')
      ? NextResponse.redirect(new URL('/admin/login', req.url))
      : NextResponse.next();
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Referrer-Policy', 'same-origin');
  return res;
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
