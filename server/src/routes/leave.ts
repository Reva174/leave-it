import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { generateMessage, generationSchema } from '../services/generator.js';
import { enumForLeave, enumForStatus, serializeLeave } from './serializers.js';

export function leaveRoutes() {
  const router = Router();
  router.post('/generate', requireAuth, async (req, res) => {
    const parsed = generationSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Please check the leave details and try again.' });
    return res.json(await generateMessage(parsed.data));
  });
  router.use(requireAuth);
  router.post('/', async (req, res) => {
    const parsed = generationSchema.omit({ useAI: true }).extend({ generatedSubject: z.string().max(255).optional(), generatedMessage: z.string().min(1).max(10000), status: z.enum(['Draft', 'Sent']).optional() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'The request is missing required details.' });
    const data = parsed.data;
    const record = await prisma.leaveRequest.create({ data: {
      userId: req.user!.id, originalReason: data.originalReason, leaveType: enumForLeave(data.leaveType),
      startDate: data.startDate ? new Date(`${data.startDate}T12:00:00Z`) : null, endDate: data.endDate ? new Date(`${data.endDate}T12:00:00Z`) : null,
      duration: data.duration, recipientType: data.recipient, outputFormat: data.format, selectedTone: data.tone, corporateIntensity: data.intensity,
      generatedSubject: data.generatedSubject, generatedMessage: data.generatedMessage, status: data.status === 'Sent' ? 'SENT' : 'DRAFT', sentAt: data.status === 'Sent' ? new Date() : null
    }, include: { feedback: true } });
    return res.status(201).json({ leaveRequest: serializeLeave(record) });
  });
  router.get('/', async (req, res) => {
    const records = await prisma.leaveRequest.findMany({ where: { userId: req.user!.id }, include: { feedback: true }, orderBy: { createdAt: 'desc' } });
    return res.json({ leaveRequests: records.map(serializeLeave) });
  });
  router.get('/:id', async (req, res) => {
    const record = await prisma.leaveRequest.findFirst({ where: { id: req.params.id, userId: req.user!.id }, include: { feedback: true } });
    if (!record) return res.status(404).json({ message: 'Request not found.' });
    return res.json({ leaveRequest: serializeLeave(record) });
  });
  router.patch('/:id', async (req, res) => {
    const parsed = z.object({ originalReason: z.string().trim().min(3).max(3000).optional(), generatedSubject: z.string().max(255).nullable().optional(), generatedMessage: z.string().min(1).max(10000).optional(), status: z.enum(['Draft', 'Sent', 'Pending', 'Approved', 'Rejected', 'Approved with modifications', 'Withdrawn']).optional(), tone: z.string().max(80).optional() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid request update.' });
    const owned = await prisma.leaveRequest.findFirst({ where: { id: req.params.id, userId: req.user!.id } });
    if (!owned) return res.status(404).json({ message: 'Request not found.' });
    const data = parsed.data;
    const record = await prisma.leaveRequest.update({ where: { id: owned.id }, data: { originalReason: data.originalReason, generatedSubject: data.generatedSubject, generatedMessage: data.generatedMessage, selectedTone: data.tone, status: data.status ? enumForStatus(data.status) : undefined, sentAt: data.status === 'Sent' ? owned.sentAt ?? new Date() : undefined }, include: { feedback: true } });
    return res.json({ leaveRequest: serializeLeave(record) });
  });
  router.patch('/:id/status', async (req, res) => {
    const parsed = z.enum(['Sent', 'Pending', 'Approved', 'Rejected', 'Approved with modifications', 'Withdrawn']).safeParse(req.body.status);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid request status.' });
    const owned = await prisma.leaveRequest.findFirst({ where: { id: req.params.id, userId: req.user!.id } });
    if (!owned) return res.status(404).json({ message: 'Request not found.' });
    const record = await prisma.leaveRequest.update({ where: { id: owned.id }, data: { status: enumForStatus(parsed.data), sentAt: parsed.data === 'Sent' ? owned.sentAt ?? new Date() : owned.sentAt }, include: { feedback: true } });
    return res.json({ leaveRequest: serializeLeave(record) });
  });
  router.delete('/:id', async (req, res) => {
    const owned = await prisma.leaveRequest.findFirst({ where: { id: req.params.id, userId: req.user!.id }, select: { id: true } });
    if (!owned) return res.status(404).json({ message: 'Request not found.' });
    await prisma.leaveRequest.delete({ where: { id: owned.id } });
    return res.json({ ok: true });
  });
  return router;
}
