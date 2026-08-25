import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('mindtrack_session')?.value;
  const { pathname } = request.nextUrl;

  // Define public paths that don't need auth
  const isPublicPath = pathname === '/' || pathname === '/login' || pathname === '/register';
  
  // Define asset paths to ignore
  const isAsset = pathname.startsWith('/_next/') || pathname.startsWith('/api/') || pathname.includes('.');

  if (isAsset) {
    return NextResponse.next();
  }

  if (!token && !isPublicPath) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (token && isPublicPath) {
    // If logged in, redirect to dashboard from landing/login/register pages
    if (pathname === '/login' || pathname === '/register') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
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
