import { and, asc, count, eq, ne } from 'drizzle-orm';
import type { StaffRole } from '@ph/shared';
import { db } from '../db/client';
import { users, type UserRow } from '../db/schema';
import { badRequest, conflict, notFound } from '../lib/errors';
import { hashPassword } from '../lib/password';
import { deleteUserSessions } from '../lib/sessions';

export async function findUserByEmail(email: string) {
  const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  return row ?? null;
}

export async function listUsers() {
  return db.select().from(users).orderBy(asc(users.name));
}

export async function createUser(input: { name: string; email: string; role: StaffRole; password: string }) {
  if (await findUserByEmail(input.email)) {
    throw conflict('An account with this email already exists.', { email: 'This email is already registered.' });
  }
  const [row] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email.toLowerCase(),
      role: input.role,
      passwordHash: await hashPassword(input.password),
    })
    .returning();
  return row!;
}

async function activeAdminCount(exceptId: string) {
  const [row] = await db
    .select({ n: count() })
    .from(users)
    .where(and(eq(users.role, 'ADMIN'), eq(users.isActive, true), ne(users.id, exceptId)));
  return Number(row?.n ?? 0);
}

export async function updateUser(
  actor: UserRow,
  id: string,
  input: { name?: string; role?: StaffRole; isActive?: boolean; password?: string },
) {
  const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!target) throw notFound('Staff account');

  const losesAdmin =
    target.role === 'ADMIN' && target.isActive && (input.role === 'EDITOR' || input.isActive === false);
  if (losesAdmin) {
    if (target.id === actor.id) {
      throw badRequest('You cannot remove your own administrator access. Ask another administrator.');
    }
    if ((await activeAdminCount(target.id)) === 0) {
      throw badRequest('At least one active administrator is required.');
    }
  }

  const values: Partial<typeof users.$inferInsert> = {};
  if (input.name !== undefined) values.name = input.name;
  if (input.role !== undefined) values.role = input.role;
  if (input.isActive !== undefined) values.isActive = input.isActive;
  if (input.password !== undefined) values.passwordHash = await hashPassword(input.password);
  if (Object.keys(values).length === 0) return target;

  const [row] = await db.update(users).set(values).where(eq(users.id, id)).returning();
  // A deactivated account or a reset password ends every existing session for that person.
  if (input.isActive === false || input.password !== undefined) await deleteUserSessions(id);
  return row!;
}
