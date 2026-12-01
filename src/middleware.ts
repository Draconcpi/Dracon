import { NextResponse, type NextRequest } from 'next/server';
import { AUTH_COOKIE, verifyToken } from '@/lib/jwt';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // CSRF: browsers always send Origin on cross-site writes; refuse any that isn't ours
  if (pathname.startsWith('/api/') && UNSAFE_METHODS.has(request.method)) {
    const origin = request.headers.get('origin');
    if (origin && new URL(origin).host !== request.headers.get('host')) {
      return NextResponse.json({ success: false, error: 'Origem não permitida.' }, { status: 403 });
    }
    return NextResponse.next();
  }

  // The admin UI is only served to a valid session (the API checks again on every write)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = request.cookies.get(AUTH_COOKIE)?.value;
    if (!token || !(await verifyToken(token))) {
      const login = new URL('/admin/login', request.url);
      const response = NextResponse.redirect(login);
      if (token) response.cookies.delete(AUTH_COOKIE);
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
