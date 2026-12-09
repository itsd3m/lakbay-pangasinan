import { rateLimit } from 'express-rate-limit';
import { env } from '../env';

const json = (message: string) => ({ error: { code: 'RATE_LIMITED', message } });

/** Slows down password guessing: 10 attempts per 15 minutes per IP. */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  skip: () => env.NODE_ENV === 'test',
  message: json('Too many sign-in attempts. Please wait 15 minutes and try again.'),
});

/** Stops inquiry spam: 5 messages per 10 minutes per IP. */
export const inquiryLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: json('You have sent several messages in a short time. Please try again in a few minutes.'),
});
