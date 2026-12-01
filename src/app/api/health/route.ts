import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { isJwtConfigured } from '@/lib/jwt';

export const dynamic = 'force-dynamic';

// GET /api/health - deployment diagnostics with booleans only (never values or secrets)
export async function GET() {
  let database = false;
  let adminUsers = 0;
  try {
    adminUsers = await prisma.user.count();
    database = true;
  } catch (error) {
    console.error('Health check: database unavailable', error);
  }

  const ok = database && isJwtConfigured() && adminUsers > 0;
  return NextResponse.json(
    { ok, database, jwtSecret: isJwtConfigured(), adminAccount: adminUsers > 0 },
    { status: ok ? 200 : 503 }
  );
}
