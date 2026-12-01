import { SignJWT, jwtVerify } from 'jose';

// Edge-safe (no next/headers): shared by middleware and route handlers.

export const AUTH_COOKIE = 'dracon-auth-token';
const DEV_SECRET = 'dracon-secret-key-change-in-production';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

// A known fallback secret in production would let anyone forge an admin session
function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' && (!secret || secret.length < 32)) {
    throw new Error('JWT_SECRET ausente ou curto demais (mínimo 32 caracteres) em produção.');
  }
  return new TextEncoder().encode(secret || DEV_SECRET);
}

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ['HS256'] });
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}
