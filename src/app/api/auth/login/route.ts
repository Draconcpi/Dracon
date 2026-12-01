import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { signToken, getAuthCookieOptions } from '@/lib/auth';
import { isJwtConfigured } from '@/lib/jwt';
import { rateLimit, getClientIp } from '@/lib/utils';

// Compared against when the email is unknown, so response time doesn't reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser-not-a-password', 12);

export async function POST(request: NextRequest) {
  // Configuration problems are reported plainly: otherwise they look like a wrong password
  if (!isJwtConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Servidor sem JWT_SECRET válido (mínimo 32 caracteres). Configure na Vercel e faça Redeploy.' },
      { status: 503 }
    );
  }

  try {
    const ip = getClientIp(request);
    if (!rateLimit(`login:${ip}`, 5, 60000)) {
      return NextResponse.json(
        { success: false, error: 'Muitas tentativas. Tente novamente em 1 minuto.' },
        { status: 429 }
      );
    }

    const { email, password } = await request.json();

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password || email.length > 200 || password.length > 200) {
      return NextResponse.json(
        { success: false, error: 'Email e senha são obrigatórios.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({ where: { email: { equals: email.trim(), mode: 'insensitive' } } });
    const isValid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

    if (!user || !isValid) {
      return NextResponse.json(
        { success: false, error: 'Credenciais inválidas.' },
        { status: 401 }
      );
    }

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const cookieOptions = getAuthCookieOptions();
    const response = NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set(cookieOptions.name, token, cookieOptions);

    return response;
  } catch (error) {
    console.error('Login error:', error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return NextResponse.json(
        { success: false, error: 'O servidor não conseguiu conectar ao banco de dados. Confira a DATABASE_URL na Vercel e faça Redeploy.' },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Erro interno do servidor.' },
      { status: 500 }
    );
  }
}
