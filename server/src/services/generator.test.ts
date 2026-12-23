import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateMessage, generateTemplate, generationSchema } from './generator.js';

const input = { originalReason: 'I need to help my parents move', leaveType: 'Personal leave', duration: 'Full day', startDate: '2026-12-24', endDate: '', recipient: 'HR', format: 'Formal email', tone: 'Professional and polite', intensity: 2, useAI: false };

afterEach(() => vi.unstubAllEnvs());
describe('leave message generation', () => {
  it('validates user-provided reasons and intensity', () => {
    expect(generationSchema.safeParse({ ...input, originalReason: 'x' }).success).toBe(false);
    expect(generationSchema.safeParse({ ...input, intensity: 8 }).success).toBe(false);
  });
  it('preserves the original meaning and does not fabricate details', () => {
    const output = generateTemplate(input).message;
    expect(output).toContain('help my parents move');
    expect(output.toLowerCase()).not.toContain('medical condition');
    expect(output.toLowerCase()).not.toContain('family emergency');
  });
  it('keeps vague reasons vague', () => expect(generateTemplate({ ...input, originalReason: 'Personal matter' }).message.toLowerCase()).toContain('personal matter'));
  it('uses a safe template when AI is not requested or configured', async () => {
    vi.stubEnv('AI_API_KEY', '');
    const output = await generateMessage({ ...input, useAI: true });
    expect(output.localFallback).toBe(true);
    expect(output.message).toContain('help my parents move');
  });
});
