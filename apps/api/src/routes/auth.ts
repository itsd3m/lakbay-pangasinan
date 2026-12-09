import { Router, type CookieOptions } from 'express';
import { eq } from 'drizzle-orm';
import { changePasswordSchema, loginSchema } from '@ph/shared';
import { db } from '../db/client';
import { users } from '../db/schema';
import { env } from '../env';
import { badRequest, unauthorized } from '../lib/errors';
import { DUMMY_HASH, hashPassword, verifyPassword } from '../lib/password';
import { createSession, deleteSession, deleteUserSessions, SESSION_COOKIE, sessionMaxAgeMs } from '../lib/sessions';
import { readToken, requireAuth } from '../middleware/auth';
import { loginLimiter } from '../middleware/rate-limit';
import { parseBody } from '../middleware/validate';
import { serializeUser } from '../services/serializers';
import { findUserByEmail } from '../services/users';

export const authRouter = Router();

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    // Lax (default) keeps the cookie off cross-site requests. Use "none" only when the web app and API
    // are on different sites; the origin check in app.ts still blocks cross-site writes.
    sameSite: env.COOKIE_SAMESITE,
    domain: env.COOKIE_DOMAIN,
    path: '/',
  };
}

authRouter.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = parseBody(loginSchema, req.body);
  const user = await findUserByEmail(email);
  // Always run bcrypt so response time doesn't reveal whether the email exists.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw unauthorized('Incorrect email or password.');
  if (!user.isActive) throw unauthorized('This account has been deactivated. Contact an administrator.');

  const { token, expiresAt } = await createSession(user.id, {
    userAgent: req.get('user-agent'),
    ip: req.ip,
  });
  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));

  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: sessionMaxAgeMs() });
  res.json({ data: { user: serializeUser(user), expiresAt: expiresAt.toISOString() } });
});

authRouter.post('/logout', async (req, res) => {
  const token = readToken(req);
  if (token) await deleteSession(token);
  res.clearCookie(SESSION_COOKIE, cookieOptions());
  res.status(204).end();
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ data: serializeUser(req.user!) });
});

authRouter.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = parseBody(changePasswordSchema, req.body);
  const user = req.user!;
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw badRequest('Your current password is incorrect.', { currentPassword: 'Incorrect password.' });
  }
  if (currentPassword === newPassword) {
    throw badRequest('Choose a password you have not used here before.', {
      newPassword: 'New password must be different.',
    });
  }
  await db.update(users).set({ passwordHash: await hashPassword(newPassword) }).where(eq(users.id, user.id));
  // Sign out every other device; keep this one.
  await deleteUserSessions(user.id, req.sessionId);
  res.status(204).end();
});
