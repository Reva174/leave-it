import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.leaveit_session as string | undefined;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return res.status(401).json({ message: 'Please log in to continue.' });
  try {
    const payload = jwt.verify(token, secret) as { sub: string };
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, email: true, name: true } });
    if (!user) return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}
