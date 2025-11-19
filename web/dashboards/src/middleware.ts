/**
 * Middleware - Production Ready
 *
 * Authentication & Locale handling
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const locales = ['ar', 'en'];
const defaultLocale = 'ar';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if pathname has locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  // Redirect root to default locale
  if (pathname === '/') {
    return NextResponse.redirect(new URL(`/${defaultLocale}/dashboards`, request.url));
  }

  // Add locale if missing
  if (!pathnameHasLocale && !pathname.startsWith('/api') && !pathname.startsWith('/_next')) {
    const locale = defaultLocale;
    return NextResponse.redirect(new URL(`/${locale}${pathname}`, request.url));
  }

  // Protect dashboard routes
  if (pathname.includes('/dashboards')) {
    const token = request.cookies.get('auth-token') || request.cookies.get('token');

    // Allow access in development mode
    if (!token && process.env.NODE_ENV === 'production') {
      const locale = pathname.split('/')[1] || defaultLocale;
      return NextResponse.redirect(
        new URL(`/${locale}/login?redirect=${encodeURIComponent(pathname)}`, request.url),
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
