import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, Clipboard, MessageSquareText, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react';
import { generateTemplate } from '../lib/generator';
import type { GenerationInput } from '../types';

const sample: GenerationInput = {
  originalReason: 'I need to help my parents move this weekend', leaveType: 'Personal leave', duration: 'Full day', startDate: '', endDate: '', recipient: 'Reporting manager', format: 'Formal email', tone: 'Professional and polite', intensity: 3
};

export function LandingPage() {
  const [reason, setReason] = useState(sample.originalReason);
  const [preview, setPreview] = useState(() => generateTemplate(sample));
  const [copied, setCopied] = useState(false);
  const makePreview = () => setPreview(generateTemplate({ ...sample, originalReason: reason }));
  const copy = async () => { await navigator.clipboard?.writeText(preview.message); setCopied(true); window.setTimeout(() => setCopied(false), 1600); };
  return <div className="landing">
    <header className="landing-nav"><Link to="/" className="brand"><span className="brand-mark"><WandSparkles size={19} /></span><span>LEAVE<span className="brand-dot">.</span>IT</span></Link><nav><a href="#how-it-works">How it works</a><a href="#features">Features</a><Link to="/login">Log in</Link><Link to="/signup" className="button button-primary nav-signup">Get started <ArrowUpRight size={15} /></Link></nav></header>
    <main>
      <section className="hero-section">
        <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
        <div className="hero-copy">
          <div className="hero-badge"><span className="sparkle-pulse"><Sparkles size={14} /></span> YOUR VERY OWN CORPORATE TRANSLATOR</div>
          <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>Your excuse.<br /><span>Professionally</span><br />packaged.</motion.h1>
          <p className="hero-sub">Tell us what’s actually going on. Get a leave request that sounds like you’ve already looped in HR.</p>
          <div className="hero-actions"><Link to="/signup" className="button button-primary button-large">Generate my leave request <ArrowRight size={17} /></Link><a className="hero-scroll" href="#how-it-works"><span className="scroll-icon"><ArrowDownRight size={17} /></span> TWO MINUTES. ZERO DRAMA.</a></div>
          <div className="hero-proof"><span className="proof-dots"><i>✳</i><i>◉</i><i>✦</i></span><span>For the beautifully overthinking<br />people of the workplace.</span></div>
        </div>
        <motion.div className="preview-card" initial={{ opacity: 0, y: 30, rotate: 1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: .65, delay: .15 }}>
          <div className="preview-head"><div className="window-dots"><i /><i /><i /></div><span>MESSAGE MAKEOVER</span><span className="preview-live"><i /> LIVE PREVIEW</span></div>
          <label className="preview-label" htmlFor="reason-preview">YOUR ACTUAL REASON</label>
          <textarea id="reason-preview" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="The honest version goes here…" />
          <button className="makeover-button" onClick={makePreview}><Sparkles size={15} /> Make it corporate</button>
          <div className="preview-output"><div className="output-top"><span><span className="status-dot" /> PROFESSIONAL ERA</span><button onClick={() => void copy()} aria-label="Copy preview"><Clipboard size={15} /> {copied ? 'Copied' : 'Copy'}</button></div><div className="output-subject">Subject: {preview.subject}</div><p>{preview.message}</p></div>
          <div className="preview-footer"><ShieldCheck size={15} /><span>Same meaning. Cleaner sentences. Nothing made up.</span><Sparkles size={14} /></div>
        </motion.div>
        <div className="hero-note note-left"><span>01</span> HUMAN IN, CORPORATE OUT</div><div className="hero-note note-right"><span>02</span> APPROVAL NOT INCLUDED*</div>
      </section>
      <section className="trust-strip"><span>FOR WHEN “I NEED A DAY” NEEDS A LITTLE POLISH</span><div><b>THE WORDS</b><i>✳</i><b>THE FOLLOW-UP</b><i>✳</i><b>THE VERY REAL OUTCOME</b></div></section>
      <section className="how-section" id="how-it-works"><div className="section-overline">01 — IT’S REALLY NOT THAT DEEP</div><div className="how-heading"><h2>Three steps between you<br />and a <em>well-worded day off.</em></h2><p>We’re not getting in the way. We’re just making the message better before you hit send.</p></div><div className="steps-grid">
        {[['01', 'Tell us the real reason', 'A moving day. A migraine. A mysterious Tuesday. Your context stays yours.'], ['02', 'Pick your professional era', 'Warm, diplomatic, boardroom formal. Turn the dial until it sounds like you.'], ['03', 'Send it. Then report back.', 'Approved, rejected, pending? Your real outcomes make the stats actually useful.']].map(([num, title, body]) => <article key={num} className="step-card"><div className="step-num">{num}<ArrowUpRight size={16} /></div><h3>{title}</h3><p>{body}</p></article>)}
      </div></section>
      <section className="feature-section" id="features"><div className="feature-copy"><div className="section-overline">02 — A TOOL WITH FOLLOW-THROUGH</div><h2>We handle the words.<br /><span>You handle the truth.</span></h2><p>No invented illnesses. No fictional family emergencies. Just your actual reason, dressed for the occasion and ready for your inbox.</p><ul><li><Check size={15} /> Real reasons, professionally framed</li><li><Check size={15} /> Your own approval history and stats</li><li><Check size={15} /> No fake “92% chance” nonsense</li></ul><Link to="/signup" className="text-link">Come on in <ArrowRight size={16} /></Link></div><div className="feature-visual"><div className="visual-glow" /><div className="stat-float"><span>YOUR HISTORY, YOURS ALONE</span><strong>7<span>/10</span></strong><small>approved from resolved requests</small><div className="tiny-bars"><i /><i /><i /><i /><i /><i /><i /></div></div><div className="confetti confetti-a">✳</div><div className="confetti confetti-b">✦</div><div className="feature-stamp"><MessageSquareText size={18} /><span>PERSONAL<br />DATA ONLY</span></div></div></section>
      <section className="closing-cta"><div className="section-overline">03 — NO PROMISES, EXCEPT PUNCTUATION</div><h2>Let’s make that<br /><em>sound employable.</em></h2><p>We cannot guarantee approval. We can guarantee punctuation.</p><Link to="/signup" className="button button-light button-large">Generate my leave request <ArrowRight size={17} /></Link><span className="cta-sparkle cta-sparkle-a">✦</span><span className="cta-sparkle cta-sparkle-b">✳</span></section>
    </main>
    <footer className="landing-footer"><Link to="/" className="brand"><span className="brand-mark"><WandSparkles size={18} /></span><span>LEAVE<span className="brand-dot">.</span>IT</span></Link><span>Generate. Send. Report back.</span><span>Made for the workday plot twists.</span></footer>
  </div>;
}
