import { SignJWT, jwtVerify } from 'jose';

// Edge-safe (no next/headers): shared by middleware and route handlers.

export const AUTH_COOKIE = 'dracon-auth-token';
const DEV_SECRET = 'dracon-secret-key-change-in-production';
const MIN_SECRET_LENGTH = 32;

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export function isJwtConfigured() {
  return process.env.NODE_ENV !== 'production' || (process.env.JWT_SECRET?.length ?? 0) >= MIN_SECRET_LENGTH;
}

// A known fallback secret in production would let anyone forge an admin session
function getSecret() {
  if (!isJwtConfigured()) {
    throw new Error('JWT_SECRET ausente ou curto demais (mínimo 32 caracteres) em produção.');
  }
  return new TextEncoder().encode(process.env.JWT_SECRET || DEV_SECRET);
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
