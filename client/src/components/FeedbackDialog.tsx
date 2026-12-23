import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, X } from 'lucide-react';
import { confirmationMessages } from '../lib/feedbackMessages';
import type { Feedback, HrReaction, Outcome } from '../types';

const outcomes: Outcome[] = ['Approved', 'Rejected', 'Pending', 'Approved with modifications', 'Withdrawn'];
const reactions: HrReaction[] = ['No questions asked', 'Asked for clarification', 'Requested documentation', 'Called me directly', 'No response', 'Other'];

export function FeedbackDialog({ initial, busy, sensitive, onClose, onSubmit }: { initial?: Feedback; busy: boolean; sensitive: boolean; onClose: () => void; onSubmit: (values: Omit<Feedback, 'updatedAt'>) => void }) {
  const [outcome, setOutcome] = useState<Outcome>(initial?.outcome ?? 'Pending');
  const [reaction, setReaction] = useState<HrReaction>(initial?.hrReaction ?? 'No response');
  const [rating, setRating] = useState(initial?.funRating ?? 3);
  const [comment, setComment] = useState(initial?.additionalComment ?? '');
  const message = sensitive ? 'Your feedback helps you keep track of what happened.' : confirmationMessages[outcome];
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}><motion.div className="feedback-modal" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="feedback-title">
    <button className="modal-close" onClick={onClose} aria-label="Close feedback"><X size={18} /></button><span className="feedback-kicker"><Check size={13} /> REQUEST SENT</span><h2 id="feedback-title">How’d it go?</h2><p>Report back when you know. You can update this later.</p>
    <label>What happened?<select value={outcome} onChange={(e) => setOutcome(e.target.value as Outcome)}>{outcomes.map((value) => <option key={value}>{value}</option>)}</select></label>
    <label>How did HR react?<select value={reaction} onChange={(e) => setReaction(e.target.value as HrReaction)}>{reactions.map((value) => <option key={value}>{value}</option>)}</select></label>
    <div className="rating-field"><span>How fun was that experience?</span><div className="star-rating" role="radiogroup" aria-label="Fun rating">{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} className={value <= rating ? 'filled' : ''} aria-label={`${value} stars`} aria-checked={rating === value} role="radio" onClick={() => setRating(value)}>★</button>)}</div></div>
    <label>Anything else? <span className="optional">OPTIONAL</span><textarea rows={2} maxLength={3000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="A detail for your future self…" /></label>
    <div className="feedback-preview"><Sparkles size={15} /><span>{message}</span></div>
    <button className="button button-primary feedback-submit" disabled={busy} onClick={() => onSubmit({ outcome, hrReaction: reaction, funRating: rating, additionalComment: comment.trim() || undefined })}>{busy ? 'Saving…' : initial ? 'Update feedback' : 'Save feedback'} <Check size={15} /></button>
  </motion.div></motion.div>;
}
