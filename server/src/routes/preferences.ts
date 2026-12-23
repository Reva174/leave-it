import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

export function preferenceRoutes() {
  const router = Router();
  router.use(requireAuth);
  router.get('/', async (req, res) => { const preference = await prisma.userPreference.findUnique({ where: { userId: req.user!.id } }); return res.json({ preference }); });
  router.patch('/', async (req, res) => {
    const parsed = z.object({ preferredTone: z.string().max(80).optional(), preferredFormat: z.string().max(80).optional(), theme: z.enum(['dark', 'light']).optional() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid preferences.' });
    const preference = await prisma.userPreference.upsert({ where: { userId: req.user!.id }, create: { userId: req.user!.id, ...parsed.data }, update: parsed.data });
    return res.json({ preference });
  });
  return router;
}
