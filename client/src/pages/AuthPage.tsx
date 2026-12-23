import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { ArrowLeft, ArrowRight, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type Fields = { name: string; email: string; password: string };
const schema = z.object({ name: z.string(), email: z.email('Enter a valid email address.'), password: z.string() });

export function AuthPage({ mode }: { mode: 'login' | 'signup' | 'forgot' }) {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, setError: setFieldError, formState: { errors } } = useForm<Fields>({ defaultValues: { name: '', email: '', password: '' } });
  const signup = mode === 'signup';
  const forgot = mode === 'forgot';
  const title = forgot ? 'A fresh start.' : signup ? 'Make yourself at home.' : 'Welcome back.';
  const submit = handleSubmit(async (values) => {
    setError(''); setNotice('');
    const parsed = schema.safeParse(values);
    if (!parsed.success) { setFieldError('email', { message: parsed.error.issues[0]?.message ?? 'Check your details.' }); return; }
    if (!forgot && values.password.length < 8) { setFieldError('password', { message: 'Use at least 8 characters.' }); return; }
    if (signup && values.name.trim().length < 2) { setFieldError('name', { message: 'Please enter your name.' }); return; }
    setBusy(true);
    try {
      if (forgot) setNotice('Password reset email is not configured yet. No email was sent. Ask your workspace administrator to enable delivery.');
      else if (signup) { await signUp(values.name.trim(), values.email.trim(), values.password); navigate('/app'); }
      else { await signIn(values.email.trim(), values.password); navigate('/app'); }
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong. Try again.'); }
    finally { setBusy(false); }
  });

  return <div className="auth-page"><Link className="auth-back" to="/"><ArrowLeft size={15} /> Back to LEAVE.IT</Link><div className="auth-art"><div className="auth-art-glow" /><span className="auth-sparkle">✦</span><span className="auth-sparkle auth-sparkle-two">✳</span><div className="auth-quote"><span>“</span><h2>There’s a<br />professional way<br />to say <em>‘not today.’</em></h2><div className="quote-line" /><small>YOUR WORDS, IN THEIR PROFESSIONAL ERA</small></div><div className="auth-art-card"><ShieldCheck size={18} /><span>YOUR REQUESTS<br /><b>YOUR BUSINESS</b></span><Sparkles size={16} /></div></div><section className="auth-form-area"><Link to="/" className="brand auth-brand"><span className="brand-mark"><WandSparkles size={19} /></span><span>LEAVE<span className="brand-dot">.</span>IT</span></Link><div className="auth-form-wrap"><div className="section-overline">YOUR PERSONAL LEAVE DESK</div><h1>{title}</h1><p className="auth-sub">{forgot ? 'We’ll tell you what is and isn’t configured.' : signup ? 'Good wording is one less thing to think about.' : 'Your professional era is right where you left it.'}</p>
      <form onSubmit={(event) => void submit(event)} className="auth-form">
        {signup && <label>Your name<input autoComplete="name" placeholder="Alex Morgan" {...register('name')} />{errors.name && <small className="field-error">{errors.name.message}</small>}</label>}
        <label>Work email<input autoComplete="email" type="email" placeholder="you@company.com" {...register('email')} />{errors.email && <small className="field-error">{errors.email.message}</small>}</label>
        {!forgot && <label>Password<input autoComplete={signup ? 'new-password' : 'current-password'} type="password" placeholder="At least 8 characters" {...register('password')} />{errors.password && <small className="field-error">{errors.password.message}</small>}</label>}
        {!signup && !forgot && <div className="forgot-row"><span>One less thing to worry about.</span><Link to="/forgot-password">Forgot password?</Link></div>}
        {error && <div className="form-error" role="alert">{error}</div>}{notice && <div className="form-notice" role="status">{notice}</div>}
        <button className="button button-primary auth-submit" disabled={busy}>{busy ? <><span className="spinner" /> One moment…</> : <>{forgot ? 'Check reset options' : signup ? 'Create your account' : 'Log in'} <ArrowRight size={16} /></>}</button>
      </form>
      {!forgot && <p className="auth-switch">{signup ? 'Already have an account?' : 'New around here?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create an account'}</Link></p>}
      {forgot && <Link className="text-link auth-return" to="/login">Back to log in <ArrowRight size={15} /></Link>}
      <div className="privacy-caption"><ShieldCheck size={14} /> Your leave history stays private to your account.</div>
      </div></section></div>;
}
