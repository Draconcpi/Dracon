// Runs during the Vercel build: creates or updates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
// (SEED_ADMIN_* also accepted). Does nothing when they are not set.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Values pasted into a dashboard often keep their quotes or a trailing newline
const clean = (value) => value?.trim().replace(/^(['"])(.*)\1$/, '$2').trim();

const email = clean(process.env.ADMIN_EMAIL ?? process.env.SEED_ADMIN_EMAIL);
const password = clean(process.env.ADMIN_PASSWORD ?? process.env.SEED_ADMIN_PASSWORD);

if (!email && !password) {
  console.log('[sync-admin] ADMIN_EMAIL/ADMIN_PASSWORD não definidos; nada a fazer.');
  process.exit(0);
}
if (!email || !password) {
  console.error('[sync-admin] Defina ADMIN_EMAIL e ADMIN_PASSWORD juntos.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('[sync-admin] ADMIN_PASSWORD precisa ter pelo menos 12 caracteres.');
  process.exit(1);
}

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
} finally {
  await prisma.$disconnect();
}
