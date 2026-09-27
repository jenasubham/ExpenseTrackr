import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Proxy (Edge Middleware) for server-side route protection.
 *
 * - Unauthenticated users are redirected to /login when accessing protected routes.
 * - Already authenticated users are redirected away from /login to /.
 * - Cookie presence is used as the auth signal (token validity is enforced by
 *   Firestore rules and the /api/savings server-side verifyIdToken check).
 * - Static assets, API routes, and PWA files are always allowed through.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAuthToken = request.cookies.has('auth_token');

  const isLoginPage = pathname === '/login';

  // Authenticated user on login page -> redirect to dashboard
  if (hasAuthToken && isLoginPage) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Unauthenticated user on protected page -> redirect to login
  if (!hasAuthToken && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

/**
 * Matcher config: run proxy on all routes EXCEPT:
 * - /api/* (server API routes handle their own auth)
 * - /_next/* (Next.js internal assets)
 * - Static files (favicon, icons, manifest, service worker, fonts, images)
 */
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon\\.ico|icon\\.png|apple-icon\\.png|manifest\\.json|sw\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|eot)).*)',
  ],
};
