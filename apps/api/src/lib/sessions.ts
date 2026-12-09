import crypto from 'node:crypto';
import { and, eq, gt, lt, ne } from 'drizzle-orm';
import { db } from '../db/client';
import { sessions, users, type UserRow } from '../db/schema';
import { env } from '../env';

export const SESSION_COOKIE = 'ph_session';

const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

export function sessionMaxAgeMs() {
  return env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
}

/** Creates a session and returns the raw token (shown once, stored only in the cookie). */
export async function createSession(userId: string, meta: { userAgent?: string; ip?: string }) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + sessionMaxAgeMs());
  await db.insert(sessions).values({
    userId,
    tokenHash: sha256(token),
    expiresAt,
    userAgent: meta.userAgent?.slice(0, 300) ?? null,
    ip: meta.ip ?? null,
  });
  // Opportunistic cleanup keeps the table small without a cron job.
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  return { token, expiresAt };
}

/** Returns the active user for a token, or null if the session is missing, expired or the account is disabled. */
export async function findSessionUser(token: string): Promise<{ user: UserRow; sessionId: string } | null> {
  const rows = await db
    .select({ user: users, sessionId: sessions.id })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  const row = rows[0];
  if (!row || !row.user.isActive) return null;
  return row;
}

export async function deleteSession(token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
}

/** Signs a user out everywhere (optionally keeping the current session), e.g. after a password change. */
export async function deleteUserSessions(userId: string, exceptSessionId?: string) {
  await db
    .delete(sessions)
    .where(
      exceptSessionId
        ? and(eq(sessions.userId, userId), ne(sessions.id, exceptSessionId))
        : eq(sessions.userId, userId),
    );
}
