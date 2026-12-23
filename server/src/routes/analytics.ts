import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { approvalSummary, type AnalyticsOutcome } from '../services/analytics.js';
import { leaveLabels, outcomeLabels, reactionLabels, whereCreated } from './serializers.js';

export function analyticsRoutes() {
  const router = Router();
  router.use(requireAuth);
  const getRecords = async (userId: string, range?: string) => prisma.leaveRequest.findMany({ where: { userId, ...whereCreated(range) }, include: { feedback: true }, orderBy: { createdAt: 'asc' } });
  router.get('/overview', async (req, res) => {
    const records = await getRecords(req.user!.id, String(req.query.range ?? 'all'));
    const summary = approvalSummary(records.map((r) => r.feedback?.outcome ?? r.status) as AnalyticsOutcome[]);
    const fun = records.flatMap((r) => r.feedback ? [r.feedback.funRating] : []);
    const resolved = records.filter((r) => r.feedback && ['APPROVED', 'REJECTED', 'MODIFIED'].includes(r.feedback.outcome));
    const clarified = resolved.filter((r) => r.feedback?.hrReaction === 'CLARIFICATION').length;
    return res.json({ generated: records.length, approved: summary.approved, rejected: summary.rejected, pending: records.filter((r) => r.status === 'PENDING').length, approvalRate: summary.approvalRate, averageFunRating: fun.length ? Number((fun.reduce((a, b) => a + b, 0) / fun.length).toFixed(1)) : null, clarificationRate: resolved.length ? Math.round(clarified / resolved.length * 100) : null, totalResolved: summary.totalResolved });
  });
  router.get('/monthly', async (req, res) => {
    const records = await getRecords(req.user!.id, String(req.query.range ?? '3m'));
    const groups = new Map<string, { month: string; requests: number; approved: number; rejected: number }>();
    records.forEach((r) => { const key = r.createdAt.toISOString().slice(0, 7); const group = groups.get(key) ?? { month: key, requests: 0, approved: 0, rejected: 0 }; group.requests++; const outcome = r.feedback?.outcome ?? r.status; if (outcome === 'APPROVED' || outcome === 'MODIFIED') group.approved++; if (outcome === 'REJECTED') group.rejected++; groups.set(key, group); });
    return res.json({ monthly: [...groups.values()] });
  });
  router.get('/outcomes', async (req, res) => {
    const records = await getRecords(req.user!.id, String(req.query.range ?? 'all'));
    const totals = new Map<string, number>();
    records.forEach((r) => { const status = r.feedback?.outcome ?? r.status; if (status !== 'DRAFT' && status !== 'SENT' && status !== 'WITHDRAWN') totals.set(status, (totals.get(status) ?? 0) + 1); });
    return res.json({ outcomes: [...totals].map(([name, value]) => ({ name: outcomeLabels[name as keyof typeof outcomeLabels], value })) });
  });
  router.get('/tones', async (req, res) => {
    const records = await getRecords(req.user!.id, String(req.query.range ?? 'all'));
    const counts = new Map<string, number>(); records.forEach((r) => counts.set(r.selectedTone, (counts.get(r.selectedTone) ?? 0) + 1));
    return res.json({ tones: [...counts].map(([name, value]) => ({ name, value })) });
  });
  router.get('/reactions', async (req, res) => {
    const records = await getRecords(req.user!.id, String(req.query.range ?? 'all'));
    const counts = new Map<string, number>(); records.forEach((r) => { if (r.feedback) { const label = reactionLabels[r.feedback.hrReaction]; counts.set(label, (counts.get(label) ?? 0) + 1); } });
    return res.json({ reactions: [...counts].map(([name, value]) => ({ name, value })) });
  });
  router.get('/wrapped', async (req, res) => {
    const month = String(req.query.month ?? new Date().toISOString().slice(0, 7));
    if (!/^\d{4}-\d{2}$/.test(month)) return res.status(400).json({ message: 'Month must use YYYY-MM format.' });
    const start = new Date(`${month}-01T00:00:00Z`); const end = new Date(start); end.setUTCMonth(end.getUTCMonth() + 1);
    const records = await prisma.leaveRequest.findMany({ where: { userId: req.user!.id, createdAt: { gte: start, lt: end } }, include: { feedback: true } });
    if (records.length < 3) return res.json({ insufficient: true, month, count: records.length });
    const most = (values: string[]) => [...values.reduce((map, value) => map.set(value, (map.get(value) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
    const summary = approvalSummary(records.map((r) => r.feedback?.outcome ?? r.status) as AnalyticsOutcome[]);
    const ratings = records.flatMap((r) => r.feedback ? [r.feedback.funRating] : []);
    const titles = ['The Diplomatic Professional', 'The Corporate Escape Artist', 'The Master of Polite Requests', 'The Leave Legend'];
    const title = records.length >= 8 ? titles[3] : records.length >= 6 ? titles[2] : records.length >= 4 ? titles[0] : titles[1];
    return res.json({ insufficient: false, month, count: records.length, approvalRate: summary.approvalRate, approved: summary.approved, mostUsedLeaveType: most(records.map((r) => leaveLabels[r.leaveType])), mostUsedTone: most(records.map((r) => r.selectedTone)), averageFunRating: ratings.length ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)) : null, mostCommonReaction: most(records.flatMap((r) => r.feedback ? [reactionLabels[r.feedback.hrReaction]] : [])), title });
  });
  return router;
}
