import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Route protection middleware.
 * Phase 1: Stub passthrough — all requests pass through.
 * Phase 3+: Will check iron-session for authenticated routes.
 *
 * NOTE: This runs in Edge Runtime. Do NOT import bcryptjs here.
 */
export function middleware(request: NextRequest) {
  // Phase 1 stub: pass all requests through
  // Phase 3 will add: session check for protected routes
  return NextResponse.next();
}

export const config = {
  // Routes that will require authentication in Phase 3+
  matcher: [
    '/demo/:path*',
    '/quiz/:path*',
    '/profile/:path*',
  ],
};
