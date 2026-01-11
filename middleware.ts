import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function middleware(request: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const accessToken = request.cookies.get('sb-uktskdljkotipgtewess-auth-token')?.value;
  let isAuthenticated = false;

  if (accessToken) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      isAuthenticated = !!session;
    } catch (error) {
      isAuthenticated = false;
    }
  }

  const isAuthPage = request.nextUrl.pathname.startsWith('/login');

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
