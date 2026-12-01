// Applies the Prisma schema during the build over a direct connection:
// Neon's pooled host (-pooler, PgBouncer) does not support the schema engine reliably.
import { execSync } from 'node:child_process';

function directUrl(raw) {
  if (!raw) return raw;
  try {
    const url = new URL(raw);
    url.hostname = url.hostname.replace('-pooler.', '.');
    url.searchParams.delete('pgbouncer');
    return url.toString();
  } catch {
    return raw;
  }
}

const url = process.env.DIRECT_URL || directUrl(process.env.DATABASE_URL);
if (!url) {
  console.error('[push-schema] DATABASE_URL não está definida no ambiente do build.');
  process.exit(1);
}

try {
  execSync('npx prisma db push --skip-generate', { stdio: 'inherit', env: { ...process.env, DATABASE_URL: url } });
} catch {
  console.error(
    '[push-schema] Falha ao aplicar o schema. Confira DATABASE_URL (senha atual do Neon) nas variáveis da Vercel ' +
      'ou defina DIRECT_URL com a conexão direta (host sem "-pooler").'
  );
  process.exit(1);
}
