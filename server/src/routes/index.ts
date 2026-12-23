import { Router } from 'express';
import { authRoutes } from './auth.js';
import { leaveRoutes } from './leave.js';
import { feedbackRoutes } from './feedback.js';
import { analyticsRoutes } from './analytics.js';
import { preferenceRoutes } from './preferences.js';

export function createApiRouter() {
  const router = Router();
  router.use('/auth', authRoutes());
  router.use('/leave', leaveRoutes());
  router.use('/feedback', feedbackRoutes());
  router.use('/analytics', analyticsRoutes());
  router.use('/preferences', preferenceRoutes());
  return router;
}
