import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { ArrowRight, ArrowUpRight, Clock3, Crown, Plus, ShieldCheck, Sparkles, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { RequestRow } from '../components/RequestRow';
import { useAuth } from '../context/AuthContext';
import { useRecords } from '../hooks/useRecords';
import { summarize } from '../lib/analytics';

function activity(records: ReturnType<typeof useRecords>['records']) {
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - 5 + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { month: d.toLocaleDateString(undefined, { month: 'short' }), requests: records.filter((r) => r.createdAt.startsWith(key)).length };
  });
}

export function DashboardPage() {
  const { user } = useAuth();
  const { records, loading, error } = useRecords();
  const summary = useMemo(() => summarize(records), [records]);
  const chart = useMemo(() => activity(records), [records]);
  const recent = records.slice(0, 4);
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';
  return <div className="dashboard-page">
    <SectionTitle eyebrow="YOUR PERSONAL OVERVIEW" title={`${greeting}, ${user?.name.split(' ')[0] ?? 'there'}.`} text="Your next well-worded request is just a few clicks away." action={<Link to="/app/generate" className="button button-primary"><Plus size={16} /> Generate a request</Link>} />
    {user?.mode === 'local' && <div className="local-banner"><ShieldCheck size={16} /><span><b>Private local mode.</b> Your requests are stored in this browser. Connect a configured API to sync across devices.</span></div>}
    {error && <div className="form-error">{error}</div>}
    <div className="stats-grid">
      <div className="stat-card stat-primary"><span className="stat-label">REQUESTS GENERATED <span className="stat-icon"><Sparkles size={15} /></span></span><strong>{summary.generated}</strong><small>All your leave requests, in one place</small><div className="stat-deco">✳</div></div>
      <div className="stat-card"><span className="stat-label">APPROVED <span className="stat-icon green"><ThumbsUp size={14} /></span></span><strong>{summary.approved}</strong><small>Reported as approved</small></div>
      <div className="stat-card"><span className="stat-label">WAITING ON HR <span className="stat-icon amber"><Clock3 size={14} /></span></span><strong>{summary.pending}</strong><small>Still in the maybe pile</small></div>
      <div className="stat-card"><span className="stat-label">APPROVAL RATE <span className="stat-icon violet"><ArrowUpRight size={15} /></span></span><strong>{summary.approvalRate === null ? '—' : `${summary.approvalRate}%`}</strong><small>{summary.approvalRate === null ? 'Add resolved outcomes to see this' : 'Of resolved requests only'}</small></div>
    </div>
    <div className="dashboard-columns"><section className="panel activity-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR RHYTHM</span><h2>Request activity</h2></div><span className="small-tag">LAST 6 MONTHS</span></div>{records.length === 0 ? <div className="chart-empty"><span className="empty-graphic"><Sparkles size={22} /></span><h3>Your story starts here.</h3><p>Once you generate a request, your activity will show up right here.</p><Link to="/app/generate" className="text-link">Make your first request <ArrowRight size={14} /></Link></div> : <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><BarChart data={chart} barSize={25}><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#292536" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8e8a9c', fontSize: 11 }} /><Tooltip cursor={{ fill: '#211c31' }} contentStyle={{ background: '#171420', border: '1px solid #393247', borderRadius: 12, fontSize: 12 }} /><Bar dataKey="requests" fill="#a181ff" radius={[6, 6, 2, 2]} /></BarChart></ResponsiveContainer></div>}</section>
      <section className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">THE LATEST</span><h2>Recent requests</h2></div><Link className="panel-link" to="/app/history">View all <ArrowRight size={14} /></Link></div>{loading ? <div className="loading-lines"><i /><i /><i /></div> : recent.length ? <div className="request-list">{recent.map((record) => <RequestRow key={record.id} record={record} />)}</div> : <div className="recent-empty"><div className="empty-graphic"><MessageSquareTextIcon /></div><h3>A very clean slate.</h3><p>Every great leave request starts with a blank page.</p><Link to="/app/generate" className="button button-outline"><Plus size={15} /> Start a request</Link></div>}</section></div>
    <div className="dashboard-bottom"><div className="bottom-note"><span className="bottom-note-icon"><Star size={16} /></span><div><b>Fun rating average</b><span>{summary.averageFunRating === null ? 'Your post-request ratings will appear here.' : `${summary.averageFunRating} / 5 from your feedback`}</span></div></div><div className="bottom-note"><span className="bottom-note-icon blue"><ThumbsDown size={16} /></span><div><b>Rejected requests</b><span>{summary.rejected === 0 ? 'No rejected requests reported.' : `${summary.rejected} reported outcome${summary.rejected === 1 ? '' : 's'}`}</span></div></div><Link to="/app/wrapped" className="wrapped-teaser"><span><Crown size={16} /> YOUR MONTHLY RECAP</span><b>Your month, in professional perspective.</b><ArrowUpRight size={17} /></Link></div>
  </div>;
}

function MessageSquareTextIcon() { return <span className="empty-letter">L.</span>; }
