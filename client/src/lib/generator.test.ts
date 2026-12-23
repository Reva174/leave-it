import { describe, expect, it } from 'vitest';
import { generateTemplate } from './generator';
import type { GenerationInput } from '../types';

const base: GenerationInput = { originalReason: 'I need to help my parents move', leaveType: 'Personal leave', duration: 'Full day', startDate: '2026-12-24', endDate: '', recipient: 'Reporting manager', format: 'Formal email', tone: 'Professional and polite', intensity: 2 };

describe('template message generation', () => {
  it('keeps the user reason and adds no unprovided circumstances', () => {
    const output = generateTemplate(base).message;
    expect(output).toContain('help my parents move');
    expect(output.toLowerCase()).not.toContain('medical');
    expect(output.toLowerCase()).not.toContain('emergency');
  });
  it('handles a vague reason without inventing detail', () => {
    const output = generateTemplate({ ...base, originalReason: 'Personal matter' }).message;
    expect(output.toLowerCase()).toContain('personal matter');
    expect(output.toLowerCase()).not.toContain('family emergency');
  });
  it('includes a subject for email formats', () => expect(generateTemplate(base).subject).toBe('Personal leave request'));
  it('uses the requested date and selected tone', () => {
    const output = generateTemplate({ ...base, tone: 'Extremely formal', intensity: 5 }).message;
    expect(output).toContain('December');
    expect(output).toContain('2026');
    expect(output).toContain('formally request');
  });
});
