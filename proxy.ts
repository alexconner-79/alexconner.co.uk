import { NextResponse, type NextRequest } from 'next/server';

/** The Framer site linked to /Contact. Send any capitalised address to its lowercase page. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === pathname.toLowerCase()) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = pathname.toLowerCase();
  return NextResponse.redirect(url, 308);
}

export const config = { matcher: ['/((?!_next|media|.*\\.).*)'] };
