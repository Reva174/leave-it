import { useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { AnimatePresence, motion } from 'framer-motion';
import { Clipboard, Copy, FilePlus2, RefreshCw, Send, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { FeedbackDialog } from '../components/FeedbackDialog';
import { useAuth } from '../context/AuthContext';
import { useRecords } from '../hooks/useRecords';
import { generate as generateRequest, saveRecord, sendFeedback, updateRecord } from '../services/api';
import { confirmationMessages, isSensitiveRequest } from '../lib/feedbackMessages';
import type { Feedback, GenerationInput, GeneratedMessage, LeaveRecord } from '../types';

const types: GenerationInput['leaveType'][] = ['Casual leave', 'Sick leave', 'Emergency leave', 'Personal leave', 'Family commitment', 'Work from home', 'Half-day leave', 'Other'];
const tones: GenerationInput['tone'][] = ['Professional and polite', 'Formal HR language', 'Short and direct', 'Diplomatic', 'Extremely formal', 'Friendly but professional'];
const formSchema = z.object({
  originalReason: z.string().trim().min(3, 'Give us a little context first.').max(3000),
  leaveType: z.enum(['Casual leave', 'Sick leave', 'Emergency leave', 'Personal leave', 'Family commitment', 'Work from home', 'Half-day leave', 'Other']),
  duration: z.enum(['Full day', 'Half day', 'Multiple days']), startDate: z.string(), endDate: z.string(),
  recipient: z.enum(['HR', 'Reporting manager', 'Team lead']),
  format: z.enum(['Formal email', 'Short email', 'WhatsApp message', 'Professional chat message']),
  tone: z.enum(['Professional and polite', 'Formal HR language', 'Short and direct', 'Diplomatic', 'Extremely formal', 'Friendly but professional']),
  intensity: z.number().min(1).max(5)
}).superRefine((data, ctx) => {
  if (data.startDate && data.endDate && data.endDate < data.startDate) ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date needs to follow the start date.' });
});
const defaults: GenerationInput = { originalReason: '', leaveType: 'Personal leave', duration: 'Full day', startDate: '', endDate: '', recipient: 'Reporting manager', format: 'Formal email', tone: 'Professional and polite', intensity: 2 };

export function GeneratorPage() {
  const { user } = useAuth();
  const { upsert } = useRecords();
  const [output, setOutput] = useState<GeneratedMessage | null>(null);
  const [record, setRecord] = useState<LeaveRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [useAI, setUseAI] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const { register, getValues, setValue, watch, handleSubmit, formState: { errors } } = useForm<GenerationInput>({ resolver: zodResolver(formSchema), defaultValues: defaults });
  const intensity = watch('intensity');
  const duration = watch('duration');
  const sensitive = isSensitiveRequest(record ?? undefined, getValues('originalReason'), getValues('leaveType'));

  const generate = handleSubmit(async (values) => {
    setBusy(true); setFormMessage('');
    try {
      const generated = await generateRequest(values, useAI, user?.mode ?? 'local');
      setOutput(generated);
      if (record && user) {
        const updated = await updateRecord(user, { ...record, ...values, generatedSubject: generated.subject, generatedMessage: generated.message });
        setRecord(updated); upsert(updated);
      }
    } catch (err) { setFormMessage(err instanceof Error ? err.message : 'Generation failed. Try again.'); }
    finally { setBusy(false); }
  });
  const buildRecord = (status: LeaveRecord['status'] = 'Draft'): LeaveRecord => ({
    id: record?.id ?? crypto.randomUUID(), ...getValues(), generatedSubject: output?.subject, generatedMessage: output?.message ?? '', status,
    createdAt: record?.createdAt ?? new Date().toISOString(), sentAt: status === 'Sent' ? new Date().toISOString() : record?.sentAt, feedback: record?.feedback
  });
  const save = async (status?: LeaveRecord['status']) => {
    if (!user || !output) { setFormMessage('Generate your message before saving it.'); return null; }
    setBusy(true); setFormMessage('');
    try {
      const draft = buildRecord(status);
      const saved = record ? await updateRecord(user, draft) : await saveRecord(user, draft);
      setRecord(saved); upsert(saved); setFormMessage(status === 'Sent' ? 'Marked as sent. The brave part is over.' : 'Saved to your request history.');
      return saved;
    } catch (err) { setFormMessage(err instanceof Error ? err.message : 'Could not save that request.'); return null; }
    finally { setBusy(false); }
  };
  const copyText = async (text: string) => { try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { setFormMessage('Clipboard access is unavailable in this browser. Select and copy the message instead.'); } };
  const markSent = async () => { const saved = await save('Sent'); if (saved) setFeedbackOpen(true); };
  const changeTone = () => {
    const current = getValues('tone');
    const index = tones.indexOf(current);
    setValue('tone', tones[(index + 1) % tones.length]!);
    window.setTimeout(() => void generate(), 0);
  };
  const submitFeedback = async (values: Omit<Feedback, 'updatedAt'>) => {
    if (!user || !record) return;
    setBusy(true);
    const updated: LeaveRecord = { ...record, status: values.outcome, feedback: { ...values, updatedAt: new Date().toISOString() } };
    try {
      const result = await sendFeedback(user, updated);
      setRecord(result); upsert(result); setFeedbackOpen(false);
      setFormMessage(sensitive ? 'Your feedback is saved.' : confirmationMessages[values.outcome]);
    } catch (err) { setFormMessage(err instanceof Error ? err.message : 'Feedback could not be saved.'); }
    finally { setBusy(false); }
  };

  return <div className="generator-page"><SectionTitle eyebrow="YOUR WORDS, WITH A LITTLE STRUCTURE" title="Let’s make that sound employable." text="Tell us what’s going on. We’ll keep the meaning and polish the delivery." />
    <form className="generator-grid" onSubmit={(event) => void generate(event)}>
      <section className="panel generator-form"><div className="form-section-top"><span className="form-step">01</span><div><h2>The actual situation</h2><p>Truth first. We’ll take it from there.</p></div></div>
        <label className="field-label" htmlFor="reason">Your genuine reason <span className="optional">REQUIRED</span></label><textarea id="reason" className="reason-input" {...register('originalReason')} placeholder="What’s actually going on? You can keep this as simple as you like." maxLength={3000} />{errors.originalReason && <small className="field-error">{errors.originalReason.message}</small>}
        <div className="privacy-note"><ShieldCheck size={15} /><span>This reason stays private to your account. We won’t make details up.</span></div>
        <div className="form-row"><label>Leave type<select {...register('leaveType')}>{types.map((type) => <option key={type}>{type}</option>)}</select></label><label>Duration<select {...register('duration')}><option>Full day</option><option>Half day</option><option>Multiple days</option></select></label></div>
        <div className="form-row date-row"><label>Start date<input type="date" {...register('startDate')} /></label>{duration === 'Multiple days' && <label>End date<input type="date" {...register('endDate')} />{errors.endDate && <small className="field-error">{errors.endDate.message}</small>}</label>}</div>
        <div className="form-row"><label>Who’s it going to?<select {...register('recipient')}><option>HR</option><option>Reporting manager</option><option>Team lead</option></select></label><label>Message format<select {...register('format')}><option>Formal email</option><option>Short email</option><option>WhatsApp message</option><option>Professional chat message</option></select></label></div>
        <div className="form-divider" /><div className="tone-heading"><div><span className="form-step">02</span><div><h2>Set the professional dial</h2><p>Pick a voice. We’ll keep it human.</p></div></div><span className="dial-badge">LEVEL {intensity}</span></div>
        <label className="field-label">Your tone<select className="tone-select" {...register('tone')}>{tones.map((tone) => <option key={tone}>{tone}</option>)}</select></label>
        <div className="intensity-wrap"><div className="intensity-labels"><span>JUST ME, BUT CLEARER</span><span>BOARDROOM ENERGY</span></div><input aria-label="Corporate intensity" className="intensity-slider" type="range" min="1" max="5" {...register('intensity', { valueAsNumber: true })} /><div className="intensity-marks">{['Normal human', 'Professional', 'Diplomatic', 'Corporate robot', 'Executive formal'].map((label, i) => <span key={label} className={intensity === i + 1 ? 'selected' : ''}>{label}</span>)}</div></div>
        <label className="ai-consent"><input type="checkbox" checked={useAI} disabled={user?.mode === 'local'} onChange={(event) => setUseAI(event.target.checked)} /><span><b>{user?.mode === 'local' ? 'AI provider unavailable in local mode' : 'Use configured AI provider for this request'}</b><small>{user?.mode === 'local' ? 'Your reason stays in this browser and uses the local template engine.' : 'Only enable this if you’re comfortable sending your reason to the server’s configured AI service. Template mode works without it.'}</small></span></label>
        <button type="submit" className="button button-primary generate-button" disabled={busy}>{busy ? <><span className="spinner" /> Translating human into corporate…</> : <><Sparkles size={16} /> Make it corporate</>}</button>
        {formMessage && <div className={formMessage.includes('not') || formMessage.includes('failed') ? 'form-error' : 'form-notice'} role="status">{formMessage}</div>}
      </section>
      <section className="panel output-panel"><div className="output-panel-head"><div><span className="eyebrow">YOUR PROFESSIONAL ERA</span><h2>The message</h2></div>{output && <span className="generated-pill"><i /> GENERATED</span>}</div>
        {output ? <AnimatePresence mode="wait"><motion.div key={`${output.message.slice(0, 30)}-${record?.tone ?? ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="generated-output">
          {output.subject && <div className="subject-block"><label>SUBJECT</label><div><b>{output.subject}</b><button type="button" onClick={() => void copyText(output.subject ?? '')} aria-label="Copy subject"><Clipboard size={14} /></button></div></div>}
          <div className="message-block"><label>MESSAGE</label><pre>{output.message}</pre></div>
          {output.localFallback && <div className="template-note"><Sparkles size={14} /> Template-powered. The useful option when no AI service is configured.</div>}
          <div className="output-actions"><button type="button" className="button button-outline" onClick={() => void copyText(`${output.subject ? `Subject: ${output.subject}\n\n` : ''}${output.message}`)}><Copy size={15} /> {copied ? 'Copied' : 'Copy message'}</button><button type="button" className="icon-action" onClick={() => void generate()} title="Regenerate"><RefreshCw size={15} /><span>Regenerate</span></button><button type="button" className="icon-action" onClick={changeTone} title="Change tone"><WandSparkles size={15} /><span>Change tone</span></button></div>
          <div className="save-actions"><button type="button" className="button button-outline" disabled={busy} onClick={() => void save()}><FilePlus2 size={15} /> Save draft</button><button type="button" className="button button-primary" disabled={busy} onClick={() => void markSent()}><Send size={15} /> Mark as sent</button></div>
          {record?.feedback && <button type="button" className="edit-feedback-link" onClick={() => setFeedbackOpen(true)}>Update your feedback <ArrowIcon /></button>}
          <div className="fineprint"><ShieldCheck size={14} /> No wording guarantees approval. This message only uses the details you provided.</div>
        </motion.div></AnimatePresence> : <div className="output-empty"><div className="empty-stack"><span><WandSparkles size={20} /></span><i /><i /></div><h3>Nothing to send yet.</h3><p>Your message will appear here, polished and ready for its professional era.</p><div className="empty-tip"><Sparkles size={14} /> Helpful tip: keep your original reason as detailed or private as you like.</div></div>}
      </section>
    </form>
    <AnimatePresence>{feedbackOpen && record && <FeedbackDialog initial={record.feedback} busy={busy} sensitive={sensitive} onClose={() => setFeedbackOpen(false)} onSubmit={(values) => void submitFeedback(values)} />}</AnimatePresence>
  </div>;
}

function ArrowIcon() { return <span aria-hidden="true">↗</span>; }
