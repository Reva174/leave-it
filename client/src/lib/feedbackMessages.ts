import type { LeaveRecord } from '../types';
import type { Outcome } from '../types';

export const confirmationMessages: Record<Outcome, string> = {
  Approved: 'Corporate escape successful.',
  Rejected: 'The plot did not go as planned.',
  Pending: 'HR is thinking. Unfortunately.',
  'Approved with modifications': 'A negotiated settlement has been reached.',
  Withdrawn: 'You changed course. Fair enough.'
};

export function isSensitiveRequest(record?: Pick<LeaveRecord, 'leaveType' | 'originalReason'>, reason?: string, type?: string) {
  const leaveType = record?.leaveType ?? type ?? '';
  const originalReason = record?.originalReason ?? reason ?? '';
  return ['Sick leave', 'Emergency leave', 'Family commitment'].includes(leaveType) || /medical|hospital|illness|injury|family|parents?|children?|spouse|partner|relative|caregiv|bereav|grief|urgent|emergency|crisis|mental health|death/i.test(originalReason);
}
