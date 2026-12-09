import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { passwordSchema } from '@ph/shared';
import { db, pool } from '../db/client';
import { users } from '../db/schema';
import { hashPassword } from '../lib/password';
import { deleteUserSessions } from '../lib/sessions';

/**
 * Recovery tool: creates an administrator, or promotes/reactivates an existing account and resets its password.
 *   npm run admin:create -- --email you@example.com --name "Your Name"
 * Password comes from SEED_ADMIN_PASSWORD, or a strong one is generated and printed.
 */
function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = (arg('email') || process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
  const name = arg('name') || process.env.SEED_ADMIN_NAME || 'Site Administrator';
  if (!email) throw new Error('Pass --email you@example.com (or set SEED_ADMIN_EMAIL).');

  let password = process.env.SEED_ADMIN_PASSWORD || '';
  const generated = !password;
  if (generated) password = `${crypto.randomBytes(9).toString('base64url')}7`;
  const check = passwordSchema.safeParse(password);
  if (!check.success) throw new Error(check.error.issues[0]?.message);

  const passwordHash = await hashPassword(password);
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    await db.update(users).set({ role: 'ADMIN', isActive: true, passwordHash }).where(eq(users.id, existing.id));
    await deleteUserSessions(existing.id);
    console.log(`Updated ${email}: administrator, active, password reset.`);
  } else {
    await db.insert(users).values({ name, email, role: 'ADMIN', passwordHash });
    console.log(`Created administrator ${email}.`);
  }
  console.log(generated ? `Password: ${password}\n(Shown once — copy it now.)` : 'Password: the value of SEED_ADMIN_PASSWORD');
}

main()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error((err as Error).message);
    await pool.end();
    process.exit(1);
  });
