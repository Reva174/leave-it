import { describe, expect, it } from 'vitest';
import { summarize } from './analytics';
import type { LeaveRecord } from '../types';

function record(status: LeaveRecord['status'], outcome?: string): LeaveRecord {
  return { id: crypto.randomUUID(), originalReason: 'Personal plans', leaveType: 'Personal leave', duration: 'Full day', startDate: '', endDate: '', recipient: 'HR', format: 'Formal email', tone: 'Professional and polite', intensity: 2, generatedMessage: 'Hello.', status, createdAt: new Date().toISOString(), feedback: outcome ? { outcome: outcome as NonNullable<LeaveRecord['feedback']>['outcome'], hrReaction: 'No response', funRating: 4, updatedAt: new Date().toISOString() } : undefined };
}

describe('approval analytics', () => {
  it('shows no percentage before a resolved outcome exists', () => expect(summarize([record('Pending')]).approvalRate).toBeNull());
  it('returns 100% when every resolved request was approved', () => expect(summarize([record('Approved'), record('Approved')]).approvalRate).toBe(100));
  it('returns 0% when every resolved request was rejected', () => expect(summarize([record('Rejected'), record('Rejected')]).approvalRate).toBe(0));
  it('excludes pending and withdrawn requests from the denominator', () => {
    const summary = summarize([record('Approved'), record('Rejected'), record('Pending'), record('Withdrawn')]);
    expect(summary.approvalRate).toBe(50);
    expect(summary.pending).toBe(1);
  });
  it('counts modified approvals as approved', () => expect(summarize([record('Approved with modifications')]).approvalRate).toBe(100));
  it('returns empty rating and clarification metrics when no feedback exists', () => {
    const summary = summarize([record('Sent')]);
    expect(summary.averageFunRating).toBeNull();
    expect(summary.clarificationRate).toBeNull();
  });
});
