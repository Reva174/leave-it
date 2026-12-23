import { describe, expect, it } from 'vitest';
import { approvalSummary } from './analytics.js';

describe('approvalSummary', () => {
  it('returns null when there are no resolved requests', () => expect(approvalSummary(['PENDING', 'WITHDRAWN', 'SENT']).approvalRate).toBeNull());
  it('handles all approved requests', () => expect(approvalSummary(['APPROVED', 'APPROVED']).approvalRate).toBe(100));
  it('handles all rejected requests', () => expect(approvalSummary(['REJECTED']).approvalRate).toBe(0));
  it('excludes pending and withdrawn requests from the denominator', () => {
    const summary = approvalSummary(['APPROVED', 'REJECTED', 'PENDING', 'WITHDRAWN']);
    expect(summary.totalResolved).toBe(2);
    expect(summary.approvalRate).toBe(50);
  });
  it('treats approved with modifications as approved', () => {
    const summary = approvalSummary(['MODIFIED', 'REJECTED']);
    expect(summary.approved).toBe(1);
    expect(summary.approvalRate).toBe(50);
  });
});
