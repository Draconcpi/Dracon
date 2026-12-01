import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

// Sets (or creates) the admin password from ADMIN_EMAIL / ADMIN_PASSWORD. Usage: npm run admin:reset
const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD (mínimo 12 caracteres).');
  }

  const hash = await bcrypt.hash(password, 12);
  const existing = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });

  if (existing) {
    // Updating also moves updatedAt forward, which signs out every open session
    await prisma.user.update({ where: { id: existing.id }, data: { password: hash } });
    console.log(`Senha atualizada para ${existing.email}.`);
  } else {
    await prisma.user.create({ data: { email, name: 'Dracon Admin', password: hash, role: 'admin' } });
    console.log(`Administrador criado: ${email}.`);
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
