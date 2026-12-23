export type LeaveType = 'Casual leave' | 'Sick leave' | 'Emergency leave' | 'Personal leave' | 'Family commitment' | 'Work from home' | 'Half-day leave' | 'Other';
export type LeaveDuration = 'Full day' | 'Half day' | 'Multiple days';
export type Recipient = 'HR' | 'Reporting manager' | 'Team lead';
export type OutputFormat = 'Formal email' | 'Short email' | 'WhatsApp message' | 'Professional chat message';
export type Tone = 'Professional and polite' | 'Formal HR language' | 'Short and direct' | 'Diplomatic' | 'Extremely formal' | 'Friendly but professional';
export type Outcome = 'Approved' | 'Rejected' | 'Pending' | 'Approved with modifications' | 'Withdrawn';
export type HrReaction = 'No questions asked' | 'Asked for clarification' | 'Requested documentation' | 'Called me directly' | 'No response' | 'Other';
export type RequestState = 'Draft' | 'Sent' | Outcome;

export interface GenerationInput {
  originalReason: string;
  leaveType: LeaveType;
  duration: LeaveDuration;
  startDate: string;
  endDate: string;
  recipient: Recipient;
  format: OutputFormat;
  tone: Tone;
  intensity: number;
}

export interface GeneratedMessage {
  subject?: string;
  message: string;
  localFallback?: boolean;
}

export interface Feedback {
  id?: string;
  outcome: Outcome;
  hrReaction: HrReaction;
  funRating: number;
  additionalComment?: string;
  updatedAt: string;
}

export interface LeaveRecord extends GenerationInput {
  id: string;
  generatedSubject?: string;
  generatedMessage: string;
  status: RequestState;
  createdAt: string;
  sentAt?: string;
  feedback?: Feedback;
}

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  mode: 'local' | 'remote';
}

export interface AnalyticsSummary {
  generated: number;
  approved: number;
  rejected: number;
  pending: number;
  approvalRate: number | null;
  averageFunRating: number | null;
  clarificationRate: number | null;
}
