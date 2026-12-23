import { useMemo, useState } from 'react';
import { Star, Trash2, Trophy, Search, ShieldCheck, Sparkles, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionTitle } from '../components/SectionTitle';
import { useAuth } from '../context/AuthContext';
import { useRecords } from '../hooks/useRecords';
import { deleteFeedback, removeRecord } from '../services/api';
import type { LeaveRecord } from '../types';

export function HallPage() {
  const { user } = useAuth();
  const { records, remove, upsert } = useRecords();
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const rated = useMemo(() => records.filter((r) => r.feedback).sort((a, b) => (b.feedback?.funRating ?? 0) - (a.feedback?.funRating ?? 0)).filter((r) => `${r.leaveType} ${r.originalReason}`.toLowerCase().includes(query.toLowerCase())), [records, query]);
  const allVisible = useMemo(() => records.filter((r) => !r.feedback).filter((r) => `${r.leaveType} ${r.originalReason}`.toLowerCase().includes(query.toLowerCase())), [records, query]);
  const deleteOne = async (record: LeaveRecord) => {
    if (!user || !window.confirm('Delete this request and its feedback permanently?')) return;
    try { await removeRecord(user, record); remove(record.id); setError(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not delete this request.'); }
  };
  const clearFeedback = async (record: LeaveRecord) => {
    if (!user || !window.confirm('Delete feedback for this request? The request will stay in your history.')) return;
    try { const updated = await deleteFeedback(user, record); upsert(updated); setError(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not delete feedback.'); }
  };
  return <div className="hall-page"><SectionTitle eyebrow="YOUR PERSONAL HISTORY" title="Hall of your own fame." text="Your best-rated messages, based on your feedback. No universal rankings, no borrowed data." action={<label className="history-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your history" /></label>} />
    {error && <div className="form-error">{error}</div>}
    {!records.length ? <div className="analytics-empty"><div className="empty-graphic"><Trophy size={22} /></div><h2>Every hall starts with a first draft.</h2><p>Generate a request and report back on how it went. Your personal history will grow here.</p><Link to="/app/generate" className="button button-primary">Make a request <ArrowUpRight size={15} /></Link></div> : <>
      {rated.length > 0 && <div className="hall-feature"><div className="hall-feature-header"><span><Trophy size={15} /> TOP-RATED BY YOU</span><small>YOUR HISTORY · PRIVATE</small></div><div className="hall-grid">{rated.map((record, i) => <article key={record.id} className={`hall-card ${i === 0 ? 'hall-card-top' : ''}`}><div className="hall-card-topline"><span className="rank-num">0{i + 1}</span><span className={`pill ${String(record.feedback?.outcome).toLowerCase().replaceAll(' ', '-')}`}>{record.feedback?.outcome}</span><button className="row-delete" aria-label="Delete request" onClick={() => void deleteOne(record)}><Trash2 size={14} /></button></div><span className="hall-type">{record.leaveType} · {record.createdAt.slice(0, 10)}</span>{record.generatedSubject && <b className="hall-subject">{record.generatedSubject}</b>}<p className="hall-message">{record.generatedMessage}</p><div className="hall-card-footer"><span className="stars">{Array.from({ length: 5 }, (_, index) => <i key={index} className={index < (record.feedback?.funRating ?? 0) ? 'on' : ''}>★</i>)}</span><span className="hall-outcome">{record.feedback?.outcome}</span><button onClick={() => void clearFeedback(record)} title="Delete feedback"><Trash2 size={13} /></button></div></article>)}</div></div>}
      <div className="panel history-panel"><div className="panel-heading"><div><span className="eyebrow">EVERY REQUEST GETS ITS DAY</span><h2>All your requests <span className="count-badge">{records.length}</span></h2></div></div>{allVisible.length === 0 && rated.length === 0 ? <p className="no-results">No requests match that search.</p> : <div className="history-list">{[...rated, ...allVisible].map((record) => <HistoryRow key={record.id} record={record} onDelete={() => void deleteOne(record)} />)}</div>}</div>
    </>}
    <div className="history-privacy"><ShieldCheck size={15} /><span>Your personal history is only visible in your account. Other users never see your reason or outcomes.</span><Sparkles size={15} /></div>
  </div>;
}

function HistoryRow({ record, onDelete }: { record: LeaveRecord; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  return <div className="history-entry"><button className="history-entry-main" onClick={() => setOpen((value) => !value)}><span className="request-type-icon"><Trophy size={16} /></span><span className="request-copy"><b>{record.leaveType}</b><small>{record.createdAt.slice(0, 10)} · {record.format} · {record.tone}</small></span><span className={`pill ${String(record.feedback?.outcome ?? record.status).toLowerCase().replaceAll(' ', '-')}`}>{record.feedback?.outcome ?? record.status}</span><span className="history-rating">{record.feedback ? <><Star size={13} fill="#f6b96e" /> {record.feedback.funRating}/5</> : 'No feedback yet'}</span><span className={`history-chevron ${open ? 'open' : ''}`}>⌄</span></button>{open && <div className="history-detail"><div><small>YOUR ORIGINAL REASON</small><p>{record.originalReason}</p></div><div><small>GENERATED MESSAGE</small><pre>{record.generatedMessage}</pre></div>{record.feedback?.additionalComment && <div><small>YOUR NOTE</small><p>{record.feedback.additionalComment}</p></div>}<button className="delete-request" onClick={onDelete}><Trash2 size={14} /> Delete request and feedback</button></div>}</div>;
}
