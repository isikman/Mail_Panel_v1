import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const isAuthPage = request.nextUrl.pathname.startsWith('/login');

  let isAuthenticated = false;

  const cookies = request.cookies.getAll();
  const hasAuthCookie = cookies.some(cookie =>
    cookie.name.includes('auth-token') || cookie.name.includes('sb-')
  );

  if (hasAuthCookie) {
    isAuthenticated = true;
  }

  if (!isAuthenticated && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (isAuthenticated && isAuthPage) {
    return NextResponse.redirect(new URL('/kisi-bul', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
