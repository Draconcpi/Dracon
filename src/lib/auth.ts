import { cookies } from 'next/headers';
import { decodeJwt } from 'jose';
import prisma from '@/lib/prisma';
import { AUTH_COOKIE, signToken, verifyToken, type JWTPayload } from '@/lib/jwt';

export { signToken, verifyToken, type JWTPayload };

export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  const session = await verifyToken(token);
  if (!session) return null;

  // Tokens issued before the last password change (or for a deleted user) stop working
  try {
    const user = await prisma.user.findUnique({ where: { id: session.userId }, select: { updatedAt: true } });
    const issuedAt = (decodeJwt(token).iat ?? 0) * 1000;
    if (!user || issuedAt + 1000 < user.updatedAt.getTime()) return null;
  } catch {
    return null;
  }
  return session;
}

export function getAuthCookieOptions() {
  return {
    name: AUTH_COOKIE,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    // The cookie only serves the admin, which is never reached from other sites
    sameSite: 'strict' as const,
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };
}

export async function requireAuth(): Promise<JWTPayload> {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}
