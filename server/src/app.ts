import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createApiRouter } from './routes/index.js';

export function createApp() {
  const app = express();
  const origins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean);
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) throw new Error('JWT_SECRET must be configured before production startup.');
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: (origin, callback) => callback(null, !origin || origins.includes(origin)), credentials: true }));
  app.use(express.json({ limit: '50kb' }));
  app.use(cookieParser());
  app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many attempts. Please try again in a little while.' } }));
  app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'leave-it-api' }));
  app.use('/api', createApiRouter());
  app.use((_req, res) => res.status(404).json({ message: 'That endpoint was not found.' }));
  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Request failed:', error instanceof Error ? error.message : 'unknown error');
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });
  return app;
}
