import { describe, expect, it } from 'vitest';
import { confirmationMessages, isSensitiveRequest } from './feedbackMessages';

describe('feedback tone', () => {
  it('uses a plain confirmation for sensitive request categories', () => {
    expect(isSensitiveRequest({ leaveType: 'Sick leave', originalReason: 'I need time to recover' })).toBe(true);
    expect(isSensitiveRequest({ leaveType: 'Personal leave', originalReason: 'A family member is in hospital' })).toBe(true);
  });
  it('keeps playful confirmations for ordinary contexts', () => {
    expect(isSensitiveRequest({ leaveType: 'Casual leave', originalReason: 'I am helping my parents move' })).toBe(false);
    expect(confirmationMessages.Approved).toBe('Corporate escape successful.');
  });
});
