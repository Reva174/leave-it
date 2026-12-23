import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { enumForOutcome, enumForReaction, serializeFeedback } from './serializers.js';

const outcomeInput = z.enum(['APPROVED', 'REJECTED', 'PENDING', 'MODIFIED', 'WITHDRAWN']).or(z.enum(['Approved', 'Rejected', 'Pending', 'Approved with modifications', 'Withdrawn']));
const reactionInput = z.enum(['NO_QUESTIONS', 'CLARIFICATION', 'DOCUMENTATION', 'CALLED_DIRECTLY', 'NO_RESPONSE', 'OTHER']).or(z.enum(['No questions asked', 'Asked for clarification', 'Requested documentation', 'Called me directly', 'No response', 'Other']));

export function feedbackRoutes() {
  const router = Router();
  router.use(requireAuth);
  router.post('/', async (req, res) => {
    const parsed = z.object({ leaveRequestId: z.string().min(1), outcome: outcomeInput, hrReaction: reactionInput, funRating: z.number().int().min(1).max(5), additionalComment: z.string().max(3000).optional() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Please check your feedback and try again.' });
    const owned = await prisma.leaveRequest.findFirst({ where: { id: parsed.data.leaveRequestId, userId: req.user!.id } });
    if (!owned) return res.status(404).json({ message: 'Request not found.' });
    const outcome = enumForOutcome(parsed.data.outcome);
    const reaction = enumForReaction(parsed.data.hrReaction);
    const feedback = await prisma.feedback.upsert({ where: { leaveRequestId: owned.id }, create: { leaveRequestId: owned.id, outcome, hrReaction: reaction, funRating: parsed.data.funRating, additionalComment: parsed.data.additionalComment }, update: { outcome, hrReaction: reaction, funRating: parsed.data.funRating, additionalComment: parsed.data.additionalComment } });
    await prisma.leaveRequest.update({ where: { id: owned.id }, data: { status: outcome as never } });
    return res.json({ feedback: serializeFeedback(feedback) });
  });
  router.get('/:leaveRequestId', async (req, res) => {
    const feedback = await prisma.feedback.findFirst({ where: { leaveRequestId: req.params.leaveRequestId, leaveRequest: { userId: req.user!.id } } });
    return feedback ? res.json({ feedback: serializeFeedback(feedback) }) : res.status(404).json({ message: 'Feedback not found.' });
  });
  router.patch('/:id', async (req, res) => {
    const parsed = z.object({ outcome: outcomeInput.optional(), hrReaction: reactionInput.optional(), funRating: z.number().int().min(1).max(5).optional(), additionalComment: z.string().max(3000).nullable().optional() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid feedback update.' });
    const owned = await prisma.feedback.findFirst({ where: { id: req.params.id, leaveRequest: { userId: req.user!.id } } });
    if (!owned) return res.status(404).json({ message: 'Feedback not found.' });
    const outcome = parsed.data.outcome ? enumForOutcome(parsed.data.outcome) : undefined;
    const reaction = parsed.data.hrReaction ? enumForReaction(parsed.data.hrReaction) : undefined;
    const feedback = await prisma.feedback.update({ where: { id: owned.id }, data: { outcome, hrReaction: reaction, funRating: parsed.data.funRating, additionalComment: parsed.data.additionalComment } });
    if (outcome) await prisma.leaveRequest.update({ where: { id: owned.leaveRequestId }, data: { status: outcome as never } });
    return res.json({ feedback: serializeFeedback(feedback) });
  });
  router.delete('/:id', async (req, res) => {
    const owned = await prisma.feedback.findFirst({ where: { id: req.params.id, leaveRequest: { userId: req.user!.id } } });
    if (!owned) return res.status(404).json({ message: 'Feedback not found.' });
    await prisma.feedback.delete({ where: { id: owned.id } });
    await prisma.leaveRequest.update({ where: { id: owned.leaveRequestId }, data: { status: 'SENT' } });
    return res.json({ ok: true });
  });
  return router;
}
