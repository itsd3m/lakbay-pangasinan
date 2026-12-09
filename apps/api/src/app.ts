import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './env';
import { logger } from './lib/logger';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { adminRouter } from './routes/admin';
import { authRouter } from './routes/auth';
import { publicRouter } from './routes/public';
import { serveUpload } from './routes/uploads';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (env.TRUST_PROXY) app.set('trust proxy', env.TRUST_PROXY);

  app.use(
    helmet({
      // Photos are embedded by the web app and mobile app, which may live on other origins.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(
    cors({
      origin(origin, cb) {
        // Requests without an Origin (mobile apps, curl, server-to-server) are allowed;
        // browsers are limited to the configured web origins.
        if (!origin || env.CORS_ORIGINS.includes(origin)) return cb(null, true);
        cb(null, false);
      },
      credentials: true,
    }),
  );
  if (env.NODE_ENV !== 'test') app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/api/health' } }));
  // CSRF defence in depth: browsers send Origin on cross-origin writes; refuse any that isn't ours.
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS' || !origin) return next();
    const self = `${req.protocol}://${req.get('host')}`;
    if (origin === self || env.CORS_ORIGINS.includes(origin)) return next();
    res.status(403).json({ error: { code: 'BAD_ORIGIN', message: 'Requests from this website are not allowed.' } });
  });
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());

  app.get('/uploads/:file', serveUpload);

  app.get('/', (_req, res) => res.json({ name: 'Pangasinan Heritage API', docs: '/api/health' }));
  app.use('/api', publicRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
