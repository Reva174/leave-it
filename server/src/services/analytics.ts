export type AnalyticsOutcome = 'APPROVED' | 'REJECTED' | 'PENDING' | 'MODIFIED' | 'WITHDRAWN' | 'DRAFT' | 'SENT';

export function approvalSummary(outcomes: AnalyticsOutcome[]) {
  const resolved = outcomes.filter((outcome) => outcome === 'APPROVED' || outcome === 'REJECTED' || outcome === 'MODIFIED');
  const approved = resolved.filter((outcome) => outcome === 'APPROVED' || outcome === 'MODIFIED').length;
  const rejected = resolved.filter((outcome) => outcome === 'REJECTED').length;
  return {
    totalResolved: resolved.length,
    approved,
    rejected,
    approvalRate: resolved.length ? Math.round((approved / resolved.length) * 100) : null
  };
}
