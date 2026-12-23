import type { AnalyticsSummary, LeaveRecord } from '../types';

export function summarize(records: LeaveRecord[]): AnalyticsSummary {
  const outcomes = records.map((r) => r.feedback?.outcome ?? r.status).filter((o) => o === 'Approved' || o === 'Rejected' || o === 'Approved with modifications');
  const approved = outcomes.filter((o) => o === 'Approved' || o === 'Approved with modifications').length;
  const rejected = outcomes.filter((o) => o === 'Rejected').length;
  const ratings = records.flatMap((r) => r.feedback ? [r.feedback.funRating] : []);
  const reactions = records.filter((r) => r.feedback);
  const clarifications = reactions.filter((r) => r.feedback?.hrReaction === 'Asked for clarification');
  return {
    generated: records.length,
    approved,
    rejected,
    pending: records.filter((r) => r.status === 'Pending' || r.feedback?.outcome === 'Pending').length,
    approvalRate: outcomes.length === 0 ? null : Math.round((approved / outcomes.length) * 100),
    averageFunRating: ratings.length === 0 ? null : Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)),
    clarificationRate: reactions.length === 0 ? null : Math.round((clarifications.length / reactions.length) * 100)
  };
}

export function filterSince(records: LeaveRecord[], range: '7d' | '30d' | '3m' | 'all', now = new Date()) {
  if (range === 'all') return records;
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const since = new Date(now);
  since.setDate(since.getDate() - days);
  return records.filter((r) => new Date(r.createdAt) >= since);
}
