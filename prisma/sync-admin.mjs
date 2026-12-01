// Runs during the Vercel build: creates or updates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
// (SEED_ADMIN_* also accepted). Problems are reported as warnings so they never block a deploy.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Values pasted into a dashboard often keep their quotes or a trailing newline
const clean = (value) => value?.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
const warn = (message) => {
  console.warn(`[sync-admin] AVISO: ${message}`);
  process.exit(0);
};

const email = clean(process.env.ADMIN_EMAIL ?? process.env.SEED_ADMIN_EMAIL);
const password = clean(process.env.ADMIN_PASSWORD ?? process.env.SEED_ADMIN_PASSWORD);

if (!email && !password) {
  console.log('[sync-admin] ADMIN_EMAIL/ADMIN_PASSWORD não definidos; nada a fazer.');
  process.exit(0);
}
if (!email || !password) warn('defina ADMIN_EMAIL e ADMIN_PASSWORD juntos. Administrador não alterado.');
if (password.length < 12) warn(`ADMIN_PASSWORD tem ${password.length} caracteres; o mínimo é 12. Administrador não alterado.`);

const prisma = new PrismaClient();
try {
  const existing = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
  if (!existing) {
    await prisma.user.create({ data: { email, name: 'Dracon Admin', password: await bcrypt.hash(password, 12), role: 'admin' } });
    console.log(`[sync-admin] Administrador criado: ${email}`);
  } else if (await bcrypt.compare(password, existing.password)) {
    // Untouched, so open sessions survive a redeploy
    console.log(`[sync-admin] Senha de ${existing.email} já está atualizada.`);
  } else {
    await prisma.user.update({ where: { id: existing.id }, data: { password: await bcrypt.hash(password, 12) } });
    console.log(`[sync-admin] Senha de ${existing.email} atualizada.`);
  }
} catch (error) {
  console.warn(`[sync-admin] AVISO: não foi possível criar/atualizar o administrador: ${error instanceof Error ? error.message : error}`);
} finally {
  await prisma.$disconnect();
}
