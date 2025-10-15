import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';

// Added banned countries list and codes
// const bannedCountries: Record<string, string> = {
//   US: 'United States',
//   VI: 'U.S. Virgin Islands', // United States Territory
// };

// const bannedCountryCodes = Object.keys(bannedCountries);

export function middleware() {
  // Geoblocking logic
  // const country = request.headers.get('x-vercel-ip-country') ?? false;
  // const isDev = process.env.NODE_ENV === 'development';

  // If the request is NOT for the /blocked page, and user is from a banned country (and not in dev mode)
  // if (
  //   request.nextUrl.pathname !== '/blocked' &&
  //   !isDev &&
  //   country &&
  //   bannedCountryCodes.includes(country as string)
  // ) {
  //   const url = request.nextUrl.clone();
  //   url.pathname = '/blocked';
  //   return NextResponse.redirect(url); // Redirect and exit middleware
  // }

  // If not redirected by geoblocking, proceed with normal flow and apply security headers
  const response = NextResponse.next();

  // Set security headers
  // response.headers.set(
  //   'Content-Security-Policy',
  //   "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' https://*.vercel-insights.com https://* http://*;"
  // );
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  return response;
}

// See: https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
// Existing matcher is kept, as it allows middleware to run on /blocked for security headers.
export const config = {
  matcher: '/((?!api|_next/static|_next/image|favicon.ico).*)',
};
