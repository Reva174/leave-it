import { z } from 'zod';

const dateValue = z.string().refine((value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())));
export const generationSchema = z.object({
  originalReason: z.string().trim().min(3).max(3000),
  leaveType: z.string().min(1).max(80),
  duration: z.string().min(1).max(80),
  startDate: dateValue.optional().default(''),
  endDate: dateValue.optional().default(''),
  recipient: z.string().min(1).max(80),
  format: z.string().min(1).max(80),
  tone: z.string().min(1).max(80),
  intensity: z.number().int().min(1).max(5),
  useAI: z.boolean().optional().default(false)
}).superRefine((value, ctx) => {
  if (value.startDate && value.endDate && value.endDate < value.startDate) ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date must follow the start date.' });
});
export type GenerationInput = z.infer<typeof generationSchema>;
export interface GeneratedOutput { subject?: string; message: string; localFallback?: boolean }

const subjects: Record<string, string> = {
  'Casual leave': 'Casual leave request', 'Sick leave': 'Sick leave request', 'Emergency leave': 'Leave request',
  'Personal leave': 'Personal leave request', 'Family commitment': 'Leave request for a family commitment',
  'Work from home': 'Request to work remotely', 'Half-day leave': 'Half-day leave request', Other: 'Leave request'
};
function period(input: GenerationInput) {
  if (!input.startDate) return 'on the requested date';
  const a = new Date(`${input.startDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  if (input.duration !== 'Multiple days' || !input.endDate || input.startDate === input.endDate) return `on ${a}`;
  const b = new Date(`${input.endDate}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return `from ${a} through ${b}`;
}

export function generateTemplate(input: GenerationInput): GeneratedOutput {
  const reason = input.originalReason.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  const reasonSentence = reason ? ` ${reason}.` : '';
  const kind = input.leaveType.toLowerCase();
  const greeting = input.recipient === 'HR' ? 'Hello HR team,' : input.recipient === 'Team lead' ? 'Hello team lead,' : 'Hello manager,';
  const request = input.tone === 'Short and direct'
    ? `I’m requesting ${input.duration.toLowerCase()} ${kind} ${period(input)}.${reasonSentence}`
    : `I would like to request ${input.duration.toLowerCase()} ${kind} ${period(input)}.${reasonSentence}`;
  if (input.format.includes('message') || input.format.includes('chat')) {
    return { message: `${greeting}\n\n${request} Please let me know if you need anything else. Thank you!` };
  }
  const formal = input.tone === 'Extremely formal' || input.tone === 'Formal HR language' || input.intensity >= 5;
  return {
    subject: subjects[input.leaveType] ?? 'Leave request',
    message: formal
      ? `${greeting}\n\nI am writing to formally request ${input.duration.toLowerCase()} ${kind} ${period(input)}.${reasonSentence}\n\nI will coordinate any necessary handover with ${input.recipient.toLowerCase()} and ensure that time-sensitive work is addressed. Please let me know if additional information is required.\n\nThank you for your consideration.\n\nRespectfully,\n[Your name]`
      : `${greeting}\n\n${request}\n\nI will coordinate any necessary handover before my leave. Please let me know if you need any additional information.\n\nThank you for your understanding.\n\nBest,\n[Your name]`
  };
}

export async function generateMessage(input: GenerationInput): Promise<GeneratedOutput> {
  const fallback = generateTemplate(input);
  const key = process.env.AI_API_KEY;
  if (!input.useAI || !key) return { ...fallback, localFallback: true };
  try {
    const baseUrl = (process.env.AI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '');
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.AI_MODEL ?? 'gpt-4o-mini', temperature: 0.4, messages: [
        { role: 'system', content: 'Rewrite the user-provided genuine reason as a professional leave request. Preserve its meaning. Never invent, imply, or embellish facts, medical conditions, emergencies, or family circumstances. If details are vague, keep them vague. Do not claim wording guarantees approval. Return JSON with subject (string or null) and message (string).' },
        { role: 'user', content: JSON.stringify({ originalReason: input.originalReason, leaveType: input.leaveType, duration: input.duration, dates: period(input), recipient: input.recipient, format: input.format, tone: input.tone, intensity: input.intensity }) }
      ] })
    });
    if (!response.ok) return { ...fallback, localFallback: true };
    const body = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = body.choices?.[0]?.message?.content;
    if (!content) return { ...fallback, localFallback: true };
    const parsed = JSON.parse(content) as { subject?: unknown; message?: unknown };
    if (typeof parsed.message !== 'string' || !parsed.message.trim()) return { ...fallback, localFallback: true };
    return { subject: typeof parsed.subject === 'string' ? parsed.subject : undefined, message: parsed.message };
  } catch {
    return { ...fallback, localFallback: true };
  }
}
