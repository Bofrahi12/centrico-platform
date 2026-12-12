// CLI seed: catalog data (idempotent) + optional admin from env vars.
import bcrypt from 'bcryptjs';
import { getDb, closeDb } from '../lib/db';
import { ensureSeeded } from '../lib/seed';

async function main() {
  await ensureSeeded();
  const db = getDb();

  // Admin user: created only from env vars, never a hardcoded production password.
  const email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const hash = bcrypt.hashSync(password, 12);
    await db.prepare(`INSERT INTO admin_users(email,password_hash,role) VALUES(?,?,'owner')
      ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash`).run(email.toLowerCase(), hash);
    console.log('Admin user ready:', email);
  } else {
    console.log('ADMIN_EMAIL/ADMIN_PASSWORD not set — no admin created. First run: open /admin/setup.');
  }
  await closeDb();
}
main().catch((e) => { console.error(e); process.exit(1); });
