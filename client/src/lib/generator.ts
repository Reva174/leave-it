import type { GeneratedMessage, GenerationInput } from '../types';

const recipientName: Record<GenerationInput['recipient'], string> = {
  HR: 'HR team',
  'Reporting manager': 'your team',
  'Team lead': 'the team'
};

const subjectNames: Record<GenerationInput['leaveType'], string> = {
  'Casual leave': 'Casual leave request',
  'Sick leave': 'Sick leave request',
  'Emergency leave': 'Leave request',
  'Personal leave': 'Personal leave request',
  'Family commitment': 'Leave request for a family commitment',
  'Work from home': 'Request to work remotely',
  'Half-day leave': 'Half-day leave request',
  Other: 'Leave request'
};

function dates(input: GenerationInput) {
  if (!input.startDate) return 'on the requested date';
  const start = new Date(`${input.startDate}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  if (input.duration !== 'Multiple days' || !input.endDate || input.startDate === input.endDate) return `on ${start}`;
  const end = new Date(`${input.endDate}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  return `from ${start} through ${end}`;
}

export function generateTemplate(input: GenerationInput): GeneratedMessage {
  const reason = input.originalReason.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  const period = dates(input);
  const kind = input.leaveType.toLowerCase();
  const greeting = input.recipient === 'HR' ? 'Hello HR team,' : `Hello ${input.recipient === 'Team lead' ? 'team lead' : 'manager'},`;
  const signature = '\n\nThank you for your understanding.\n\nBest,\n[Your name]';
  const detail = reason ? ` ${reason}.` : '';
  const ask = input.tone === 'Short and direct'
    ? `I’m requesting ${input.duration.toLowerCase()} ${kind} ${period}.${detail}`
    : `I would like to request ${input.duration.toLowerCase()} ${kind} ${period}.${detail}`;

  if (input.format === 'WhatsApp message' || input.format === 'Professional chat message') {
    const opener = input.format === 'WhatsApp message' && input.tone === 'Friendly but professional' ? 'Hi!' : `Hello ${recipientName[input.recipient]},`;
    const message = input.tone === 'Extremely formal'
      ? `${greeting}\n\nI respectfully request your consideration of ${input.duration.toLowerCase()} ${kind} ${period}.${detail}\n\nThank you.`
      : `${opener}\n${ask} Please let me know if you need anything else. Thank you!`;
    return { message };
  }

  const formal = input.tone === 'Extremely formal' || input.tone === 'Formal HR language' || input.intensity >= 5;
  const body = formal
    ? `${greeting}\n\nI am writing to formally request ${input.duration.toLowerCase()} ${kind} ${period}.${detail}\n\nI will coordinate any necessary handover with ${recipientName[input.recipient]} and ensure that any time-sensitive work is addressed. Please let me know if additional information is required.\n\nThank you for your consideration.\n\nRespectfully,\n[Your name]`
    : `${greeting}\n\n${ask}\n\nI will coordinate any necessary handover before my leave. Please let me know if you need any additional information.${signature}`;
  return { subject: subjectNames[input.leaveType], message: body };
}
