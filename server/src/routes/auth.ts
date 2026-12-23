import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

export function authRoutes() {
  const router = Router();
  router.post('/register', async (req, res) => {
    const parsed = z.object({ name: z.string().trim().min(2).max(80), email: z.email().transform((s) => s.toLowerCase()), password: z.string().min(8).max(100) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Please check your name, email, and password.' });
    const { name, email, password } = parsed.data;
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(503).json({ message: 'Authentication is not configured on this server.' });
    if (await prisma.user.findUnique({ where: { email } })) return res.status(409).json({ message: 'An account already exists for this email.' });
    const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) }, select: { id: true, name: true, email: true } });
    const token = jwt.sign({}, secret, { subject: user.id, expiresIn: '7d' });
    res.cookie('leaveit_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.COOKIE_SAME_SITE === 'none' ? 'none' : 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return res.status(201).json({ user });
  });
  router.post('/login', async (req, res) => {
    const parsed = z.object({ email: z.email().transform((s) => s.toLowerCase()), password: z.string().min(1).max(100) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email and password.' });
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ message: 'Email or password was not recognized.' });
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(503).json({ message: 'Authentication is not configured on this server.' });
    const token = jwt.sign({}, secret, { subject: user.id, expiresIn: '7d' });
    res.cookie('leaveit_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.COOKIE_SAME_SITE === 'none' ? 'none' : 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return res.json({ user: { id: user.id, name: user.name, email: user.email } });
  });
  router.post('/logout', (_req, res) => { res.clearCookie('leaveit_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' }); return res.json({ ok: true }); });
  router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
  router.delete('/me', requireAuth, async (req, res) => { await prisma.user.delete({ where: { id: req.user!.id } }); res.clearCookie('leaveit_session', { path: '/' }); return res.json({ ok: true }); });
  return router;
}
