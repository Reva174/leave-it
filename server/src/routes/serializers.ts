import type { Feedback, LeaveRequest, LeaveType, Prisma, RequestStatus } from '@prisma/client';

export const leaveLabels: Record<LeaveType, string> = { CASUAL: 'Casual leave', SICK: 'Sick leave', EMERGENCY: 'Emergency leave', PERSONAL: 'Personal leave', FAMILY: 'Family commitment', REMOTE: 'Work from home', HALF_DAY: 'Half-day leave', OTHER: 'Other' };
export const statusLabels: Record<RequestStatus, string> = { DRAFT: 'Draft', SENT: 'Sent', APPROVED: 'Approved', REJECTED: 'Rejected', PENDING: 'Pending', MODIFIED: 'Approved with modifications', WITHDRAWN: 'Withdrawn' };
export const outcomeLabels: Record<Feedback['outcome'], string> = { APPROVED: 'Approved', REJECTED: 'Rejected', PENDING: 'Pending', MODIFIED: 'Approved with modifications', WITHDRAWN: 'Withdrawn' };
export const reactionLabels: Record<Feedback['hrReaction'], string> = { NO_QUESTIONS: 'No questions asked', CLARIFICATION: 'Asked for clarification', DOCUMENTATION: 'Requested documentation', CALLED_DIRECTLY: 'Called me directly', NO_RESPONSE: 'No response', OTHER: 'Other' };

export const enumForLeave = (label: string): LeaveType => (Object.entries(leaveLabels).find(([, value]) => value === label)?.[0] as LeaveType | undefined) ?? 'OTHER';
export const enumForOutcome = (label: string): Feedback['outcome'] => (Object.entries(outcomeLabels).find(([, value]) => value === label)?.[0] as Feedback['outcome'] | undefined) ?? 'PENDING';
export const enumForReaction = (label: string): Feedback['hrReaction'] => (Object.entries(reactionLabels).find(([, value]) => value === label)?.[0] as Feedback['hrReaction'] | undefined) ?? 'OTHER';
export const enumForStatus = (label: string): RequestStatus | undefined => Object.entries(statusLabels).find(([, value]) => value === label)?.[0] as RequestStatus | undefined;

export function serializeFeedback(feedback: Feedback | null) {
  if (!feedback) return undefined;
  return { id: feedback.id, outcome: outcomeLabels[feedback.outcome], hrReaction: reactionLabels[feedback.hrReaction], funRating: feedback.funRating, additionalComment: feedback.additionalComment ?? undefined, updatedAt: feedback.updatedAt.toISOString() };
}
type LeaveWithFeedback = Prisma.LeaveRequestGetPayload<{ include: { feedback: true } }>;
export function serializeLeave(record: LeaveWithFeedback | LeaveRequest) {
  return {
    id: record.id, originalReason: record.originalReason, leaveType: leaveLabels[record.leaveType], duration: record.duration,
    startDate: record.startDate?.toISOString().slice(0, 10) ?? '', endDate: record.endDate?.toISOString().slice(0, 10) ?? '',
    recipient: record.recipientType, format: record.outputFormat, tone: record.selectedTone, intensity: record.corporateIntensity,
    generatedSubject: record.generatedSubject ?? undefined, generatedMessage: record.generatedMessage, status: statusLabels[record.status],
    createdAt: record.createdAt.toISOString(), sentAt: record.sentAt?.toISOString(), feedback: 'feedback' in record ? serializeFeedback(record.feedback) : undefined
  };
}
export function whereCreated(range?: string) {
  if (!range || range === 'all') return undefined;
  const days = range === '7d' ? 7 : range === '30d' ? 30 : range === '3m' ? 90 : 30;
  const since = new Date(); since.setDate(since.getDate() - days);
  return { createdAt: { gte: since } };
}
