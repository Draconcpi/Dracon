import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { getSession, signToken, getAuthCookieOptions } from '@/lib/auth';
import { rateLimit, getClientIp } from '@/lib/utils';

const MIN_LENGTH = 12;

// PUT - Change the signed-in admin's password; every other session is signed out
export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
    }
    if (!rateLimit(`password:${getClientIp(request)}`, 5, 60000)) {
      return NextResponse.json({ success: false, error: 'Muitas tentativas. Tente novamente em 1 minuto.' }, { status: 429 });
    }

    const { currentPassword, newPassword } = await request.json();
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      return NextResponse.json({ success: false, error: 'Preencha a senha atual e a nova.' }, { status: 400 });
    }
    if (newPassword.length < MIN_LENGTH || newPassword.length > 200) {
      return NextResponse.json({ success: false, error: `A nova senha precisa ter pelo menos ${MIN_LENGTH} caracteres.` }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return NextResponse.json({ success: false, error: 'Senha atual incorreta.' }, { status: 400 });
    }
    if (await bcrypt.compare(newPassword, user.password)) {
      return NextResponse.json({ success: false, error: 'A nova senha precisa ser diferente da atual.' }, { status: 400 });
    }

    await prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(newPassword, 12) } });

    // updatedAt moved forward, so older tokens are rejected; hand this browser a fresh one
    const token = await signToken({ userId: user.id, email: user.email, role: user.role });
    const cookie = getAuthCookieOptions();
    const response = NextResponse.json({ success: true, message: 'Senha alterada. Outras sessões foram encerradas.' });
    response.cookies.set(cookie.name, token, cookie);
    return response;
  } catch (error) {
    console.error('Password change error:', error);
    return NextResponse.json({ success: false, error: 'Erro ao alterar a senha.' }, { status: 500 });
  }
}
