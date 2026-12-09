import type { NextFunction, Request, Response } from 'express';
import type { StaffRole } from '@ph/shared';
import type { UserRow } from '../db/schema';
import { forbidden, unauthorized } from '../lib/errors';
import { findSessionUser, SESSION_COOKIE } from '../lib/sessions';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserRow;
      sessionId?: string;
      sessionToken?: string;
    }
  }
}

/** Reads the session from the httpOnly cookie (web) or an Authorization: Bearer header (API clients). */
export function readToken(req: Request): string | undefined {
  const cookie = req.cookies?.[SESSION_COOKIE];
  if (typeof cookie === 'string' && cookie) return cookie;
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7).trim() || undefined;
  return undefined;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = readToken(req);
  if (!token) return next(unauthorized());
  const found = await findSessionUser(token);
  if (!found) return next(unauthorized('Your session has ended. Please sign in again.'));
  req.user = found.user;
  req.sessionId = found.sessionId;
  req.sessionToken = token;
  next();
}

/** Must run after requireAuth. Permissions are enforced here, not just hidden in the UI. */
export function requireRole(...roles: StaffRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };
}
