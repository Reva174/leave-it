import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dice5, RefreshCw, Sparkles, WandSparkles, Trophy, ShieldAlert, MessageCircle, SlidersHorizontal } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { useRecords } from '../hooks/useRecords';
import { generateTemplate } from '../lib/generator';
import type { GenerationInput } from '../types';

const phrases = ['Unforeseen circumstances', 'Kindly consider', 'Personal commitment', 'Regret the inconvenience', 'At your earliest convenience', 'Thank you for your understanding', 'Please advise', 'As per our discussion', 'Looping you in', 'Please find attached', 'Moving forward', 'Circle back', 'Calendar conflict', 'Prior commitment', 'For your awareness', 'I appreciate your flexibility', 'Subject to approval', 'Many thanks', 'Just checking in', 'Gentle reminder', 'Please let me know', 'Best regards', 'Warm regards', 'Noted with thanks'];
const reactions = ['Approved. Enjoy your day.', 'Could you please provide further details?', 'Please submit the request through the official portal.', 'Noted. We will get back to you.', 'Thanks for the heads-up. Let’s coordinate coverage.', 'Received. Wishing you well.'];
const defaultInput: GenerationInput = { originalReason: 'I need a day to handle something personal', leaveType: 'Personal leave', duration: 'Full day', startDate: '', endDate: '', recipient: 'Reporting manager', format: 'Formal email', tone: 'Professional and polite', intensity: 2 };
const levels: [string, GenerationInput['tone']][] = [['Normal human', 'Short and direct'], ['Professional', 'Professional and polite'], ['Diplomatic', 'Diplomatic'], ['Corporate robot', 'Formal HR language'], ['Executive-level formal', 'Extremely formal']];

export function GamesPage() {
  const { records } = useRecords();
  const [tab, setTab] = useState<'simulator' | 'bingo' | 'slider'>('simulator');
  const [selectedId, setSelectedId] = useState('');
  const [reaction, setReaction] = useState('');
  const [marked, setMarked] = useState<boolean[]>(() => Array.from({ length: 25 }, (_, i) => i === 12));
  const [reason, setReason] = useState(defaultInput.originalReason);
  const active = records.find((r) => r.id === (selectedId || records[0]?.id));
  const board = useMemo(() => phrases.flatMap((p) => Array(1).fill(p)).slice(0, 24).reduce<string[]>((acc, item, i) => { const spot = i >= 12 ? i + 1 : i; acc[spot] = item; return acc; }, ['','','','','','','','','','','','','FREE SPACE','','','','','','','','','','','','']), []);
  const lines = useMemo(() => {
    const wins: number[][] = [];
    for (let i = 0; i < 5; i++) { wins.push(Array.from({ length: 5 }, (_, j) => i * 5 + j)); wins.push(Array.from({ length: 5 }, (_, j) => j * 5 + i)); }
    wins.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
    return wins.filter((line) => line.every((index) => marked[index])).length;
  }, [marked]);
  const versions = useMemo(() => levels.map(([label, tone], index) => ({ label, ...generateTemplate({ ...defaultInput, originalReason: reason, tone, intensity: index + 1 }) })), [reason]);
  const simulate = () => setReaction(reactions[Math.floor(Math.random() * reactions.length)] ?? reactions[0]!);
  const toggle = (index: number) => { if (index === 12) return; setMarked((current) => current.map((value, i) => i === index ? !value : value)); };
  const reset = () => setMarked(Array.from({ length: 25 }, (_, i) => i === 12));
  return <div className="games-page"><SectionTitle eyebrow="A LITTLE FUN, WITH CLEAR LABELS" title="Play room." text="Entertainment for your professional era. Fictional outcomes stay fictional." />
    <div className="game-tabs"><button className={tab === 'simulator' ? 'active' : ''} onClick={() => setTab('simulator')}><Dice5 size={16} /> HR reaction simulator</button><button className={tab === 'bingo' ? 'active' : ''} onClick={() => setTab('bingo')}><Trophy size={16} /> Corporate bingo</button><button className={tab === 'slider' ? 'active' : ''} onClick={() => setTab('slider')}><SlidersHorizontal size={16} /> Vocabulary slider</button></div>
    {tab === 'simulator' && <section className="panel game-card simulator-card"><div className="game-heading"><span className="game-icon purple"><MessageCircle size={18} /></span><div><span className="eyebrow">A COMPLETELY FICTIONAL EXCHANGE</span><h2>HR Reaction Simulator</h2><p>Pick one of your generated messages. The result is made up for fun.</p></div></div><label className="game-label">Your message<select value={selectedId || records[0]?.id || ''} onChange={(event) => { setSelectedId(event.target.value); setReaction(''); }} disabled={!records.length}>{records.map((record) => <option key={record.id} value={record.id}>{record.leaveType} — {record.createdAt.slice(0, 10)}</option>)}</select></label>{active ? <div className="sim-message"><span>YOUR SELECTED REQUEST</span><p>{active.generatedMessage.slice(0, 210)}{active.generatedMessage.length > 210 ? '…' : ''}</p></div> : <div className="no-message"><p>You need a generated message before HR can enter the imaginary chat.</p><Link to="/app/generate" className="text-link">Generate a request <span>↗</span></Link></div>}<button className="button button-primary" onClick={simulate} disabled={!active}><Dice5 size={16} /> Roll the fictional response</button>{reaction && <div className="sim-reaction"><span>FICTIONAL HR REACTION</span><b>“{reaction}”</b><small>This is random entertainment. It does not predict or influence your real HR outcome.</small></div>}<div className="fiction-warning"><ShieldAlert size={15} /> Not a prediction. Not advice. Not your real HR department.</div></section>}
    {tab === 'bingo' && <section className="panel game-card bingo-card"><div className="game-heading"><span className="game-icon amber"><Trophy size={18} /></span><div><span className="eyebrow">MARK THE PHRASES. FEEL SEEN.</span><h2>Corporate Bingo</h2><p>Tap a square when a phrase makes it into the thread. There is no prize, except a line.</p></div><div className="bingo-score"><b>{lines}</b><small>{lines === 1 ? 'BINGO LINE' : 'BINGO LINES'}</small></div></div><div className="bingo-board">{board.map((phrase, index) => <button key={`${phrase}-${index}`} onClick={() => toggle(index)} className={`${marked[index] ? 'marked' : ''} ${index === 12 ? 'free' : ''}`} aria-pressed={marked[index]}>{index === 12 ? <><Sparkles size={16} /> FREE<br />SPACE</> : phrase}</button>)}</div><div className="bingo-actions"><span>{lines ? 'A full line. The meeting could have been an email.' : 'A full row, column, or diagonal earns a bingo.'}</span><button className="icon-action" onClick={reset}><RefreshCw size={14} /> Reset board</button></div></section>}
    {tab === 'slider' && <section className="panel game-card vocab-card"><div className="game-heading"><span className="game-icon blue"><WandSparkles size={18} /></span><div><span className="eyebrow">SAME REASON. FIVE LEVELS OF POLISH.</span><h2>Corporate vocabulary slider</h2><p>Compare how the same words change as the formality dial moves.</p></div></div><label className="game-label">Your reason<textarea className="reason-input" rows={2} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} /></label><div className="vocab-list">{versions.map(({ label, subject, message }, i) => <article key={label} className="vocab-version"><div className="vocab-level"><span>LEVEL 0{i + 1}</span><b>{label}</b></div><div className="vocab-message">{subject && <small>Subject: {subject}</small>}<p>{message}</p></div></article>)}</div><div className="fiction-warning"><ShieldAlert size={15} /> This comparison keeps your original meaning. It never adds facts.</div></section>}
  </div>;
}
