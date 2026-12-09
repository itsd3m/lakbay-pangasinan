import bcrypt from 'bcryptjs';

const ROUNDS = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** A valid hash of a random string; compared against when the email is unknown so timing doesn't reveal which emails exist. */
export const DUMMY_HASH = bcrypt.hashSync('pangasinan-dummy-password-0', ROUNDS);
