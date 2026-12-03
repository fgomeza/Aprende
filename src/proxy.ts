import { NextResponse, type NextRequest } from 'next/server';
import { PROFILE_COOKIE } from '@/lib/constants';
import { PROFILES_ENABLED } from '@/lib/features';

// Without a chosen profile, everything except the picker goes to /perfiles.
// Only checks that the cookie exists; pages check that the profile is real (requireProfile).
export function proxy(request: NextRequest) {
  if (PROFILES_ENABLED && !request.cookies.has(PROFILE_COOKIE)) {
    return NextResponse.redirect(new URL('/perfiles', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!perfiles|_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|ico|webmanifest|json)$).*)'],
};
