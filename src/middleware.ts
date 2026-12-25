import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Only checks that a session cookie exists, so signed-out visitors are redirected early.
// Real authorization happens in the API routes and server layouts via getServerSession.
export function middleware(request: NextRequest) {
  const token =
    request.cookies.get('__Secure-next-auth.session-token')?.value ||
    request.cookies.get('next-auth.session-token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/checkout/:path*',
    '/profile/:path*',
    '/account/:path*',
    '/orders/:path*',
    '/wishlist/:path*',
    '/admin/:path*',
  ],
};
