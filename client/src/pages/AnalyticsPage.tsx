import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartNoAxesCombined, CircleHelp, Sparkles } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { useRecords } from '../hooks/useRecords';
import { filterSince, summarize } from '../lib/analytics';
import type { LeaveRecord } from '../types';

const colors = ['#a181ff', '#6fe0bd', '#f4b669', '#ee829d', '#6f9cff', '#d3a8ff'];
type Range = '7d' | '30d' | '3m' | 'all';
const ranges: [Range, string][] = [['7d', '7 days'], ['30d', '30 days'], ['3m', '3 months'], ['all', 'All time']];
function countBy(records: LeaveRecord[], pick: (record: LeaveRecord) => string | undefined) {
  const counts = new Map<string, number>();
  records.forEach((record) => { const value = pick(record); if (value) counts.set(value, (counts.get(value) ?? 0) + 1); });
  return [...counts].map(([name, value]) => ({ name, value }));
}
function monthData(records: LeaveRecord[]) {
  const months = new Map<string, { month: string; rate: number | null; fun: number | null; total: number; approved: number; rejected: number; ratings: number[] }>();
  records.forEach((r) => {
    const d = new Date(r.createdAt); const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const item = months.get(key) ?? { month: d.toLocaleDateString(undefined, { month: 'short' }), rate: null, fun: null, total: 0, approved: 0, rejected: 0, ratings: [] };
    item.total++; const outcome = r.feedback?.outcome ?? r.status;
    if (outcome === 'Approved' || outcome === 'Approved with modifications') item.approved++;
    if (outcome === 'Rejected') item.rejected++;
    if (r.feedback) item.ratings.push(r.feedback.funRating);
    months.set(key, item);
  });
  return [...months.values()].map((m) => { const resolved = m.approved + m.rejected; return { month: m.month, rate: resolved ? Math.round(m.approved / resolved * 100) : null, fun: m.ratings.length ? Number((m.ratings.reduce((a, b) => a + b, 0) / m.ratings.length).toFixed(1)) : null, requests: m.total }; });
}

export function AnalyticsPage() {
  const [range, setRange] = useState<Range>('all');
  const { records, loading } = useRecords();
  const filtered = useMemo(() => filterSince(records, range), [records, range]);
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const outcomes = useMemo(() => countBy(filtered, (r) => {
    const status = r.feedback?.outcome ?? r.status;
    return ['Draft', 'Sent', 'Withdrawn'].includes(status) ? undefined : status;
  }), [filtered]);
  const types = useMemo(() => countBy(filtered, (r) => r.leaveType), [filtered]);
  const tones = useMemo(() => countBy(filtered, (r) => r.tone), [filtered]);
  const reactions = useMemo(() => countBy(filtered, (r) => r.feedback?.hrReaction), [filtered]);
  const months = useMemo(() => monthData(filtered), [filtered]);
  const ratingMonths = months.filter((m) => m.fun !== null);
  const hasData = filtered.length > 0;
  const empty = <div className="chart-empty compact"><span className="empty-graphic"><CircleHelp size={19} /></span><h3>Nothing to chart just yet.</h3><p>Once your history has real activity, this chart will be too.</p></div>;
  return <div className="analytics-page"><SectionTitle eyebrow="THE FACTS, WITH ZERO VIBES-BASED MATH" title="Your history, in numbers." text="Actual outcomes from your own requests. No predictions, no invented success rates." action={<div className="range-picker" aria-label="Filter analytics range">{ranges.map(([value, label]) => <button key={value} className={range === value ? 'selected' : ''} onClick={() => setRange(value)}>{label}</button>)}</div>} />
    <div className="analytics-summary"><div className="analytics-rate"><div className="rate-copy"><span className="eyebrow">APPROVAL RATE</span><strong>{summary.approvalRate === null ? '—' : `${summary.approvalRate}%`}</strong><span>{summary.approvalRate === null ? 'No resolved requests in this range' : 'Approved / resolved requests'}</span></div><div className="rate-ring" style={{ '--rate': `${summary.approvalRate ?? 0}%` } as React.CSSProperties}><div><Sparkles size={20} /></div></div></div><div className="summary-cell"><span>GENERATED</span><b>{summary.generated}</b><small>Requests</small></div><div className="summary-cell"><span>APPROVED</span><b>{summary.approved}</b><small>Including modified approvals</small></div><div className="summary-cell"><span>REJECTED</span><b>{summary.rejected}</b><small>Reported outcomes</small></div><div className="summary-cell"><span>PENDING</span><b>{summary.pending}</b><small>Excluded from approval rate</small></div></div>
    {loading ? <div className="loading-card"><i /><i /><i /></div> : !hasData ? <div className="analytics-empty"><div className="empty-graphic"><ChartNoAxesCombined size={23} /></div><h2>The data will come when it comes.</h2><p>Generate a request and report back on the outcome. Your charts will only show your actual history.</p></div> : <>
      <div className="analytics-grid"><section className="panel chart-panel wide-chart"><div className="panel-heading"><div><span className="eyebrow">OUTCOME OVER TIME</span><h2>Monthly approval trend</h2></div><span className="chart-legend"><i /> Approved</span></div>{months.some((m) => m.rate !== null) ? <ResponsiveContainer width="100%" height={260}><LineChart data={months}><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#292536" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8e8a9c', fontSize: 11 }} /><YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#8e8a9c', fontSize: 10 }} unit="%" /><Tooltip contentStyle={{ background: '#171420', border: '1px solid #393247', borderRadius: 12, fontSize: 12 }} formatter={(value) => value === null ? ['No resolved requests', 'Approval rate'] : [`${value}%`, 'Approval rate']} /><Line type="monotone" dataKey="rate" connectNulls={false} stroke="#a181ff" strokeWidth={3} dot={{ fill: '#a181ff', stroke: '#171420', strokeWidth: 2, r: 4 }} /></LineChart></ResponsiveContainer> : empty}</section>
        <section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">THE RESULT</span><h2>Request outcomes</h2></div></div>{outcomes.length ? <div className="pie-wrap"><ResponsiveContainer width="100%" height={210}><PieChart><Pie data={outcomes} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={4}>{outcomes.map((entry, i) => <Cell key={entry.name} fill={colors[i % colors.length]} />)}</Pie><Tooltip contentStyle={{ background: '#171420', border: '1px solid #393247', borderRadius: 12 }} /></PieChart></ResponsiveContainer><div className="chart-key">{outcomes.map((entry, i) => <span key={entry.name}><i style={{ background: colors[i % colors.length] }} />{entry.name}<b>{entry.value}</b></span>)}</div></div> : empty}</section>
        <ChartBars title="Leave type distribution" eyebrow="THE REASONS, CATEGORIZED" data={types} color="#6f9cff" />
        <ChartBars title="Tone preferences" eyebrow="HOW YOU LIKE TO SOUND" data={tones} color="#a181ff" />
        <ChartBars title="HR reaction distribution" eyebrow="WHAT CAME BACK" data={reactions} color="#6fe0bd" />
        <section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">THE FEELING, AFTERWARDS</span><h2>Monthly fun rating</h2></div></div>{ratingMonths.length ? <ResponsiveContainer width="100%" height={205}><LineChart data={ratingMonths}><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#292536" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8e8a9c', fontSize: 11 }} /><YAxis domain={[1, 5]} axisLine={false} tickLine={false} tick={{ fill: '#8e8a9c', fontSize: 10 }} /><Tooltip contentStyle={{ background: '#171420', border: '1px solid #393247', borderRadius: 12 }} formatter={(value) => [`${value} / 5`, 'Fun rating']} /><Line type="monotone" dataKey="fun" stroke="#f4b669" strokeWidth={3} dot={{ fill: '#f4b669', stroke: '#171420', strokeWidth: 2, r: 4 }} /></LineChart></ResponsiveContainer> : empty}</section>
      </div>
      <div className="analytics-footnote"><CircleHelp size={15} /><span>Approval rate = approved and modified approvals divided by approved + modified + rejected. Pending and withdrawn requests are excluded. This describes your history; it does not predict another request.</span></div>
    </>}
  </div>;
}

function ChartBars({ title, eyebrow, data, color }: { title: string; eyebrow: string; data: { name: string; value: number }[]; color: string }) {
  return <section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div></div>{data.length ? <ResponsiveContainer width="100%" height={205}><BarChart data={data} layout="vertical" margin={{ left: 8, right: 12 }}><CartesianGrid strokeDasharray="3 4" horizontal={false} stroke="#292536" /><XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#8e8a9c', fontSize: 10 }} allowDecimals={false} /><YAxis type="category" dataKey="name" width={130} axisLine={false} tickLine={false} tick={{ fill: '#d4d0df', fontSize: 10 }} /><Tooltip contentStyle={{ background: '#171420', border: '1px solid #393247', borderRadius: 12, fontSize: 12 }} /><Legend /><Bar dataKey="value" name="Requests" fill={color} radius={[0, 5, 5, 0]} barSize={15} /></BarChart></ResponsiveContainer> : <div className="chart-empty compact"><span className="empty-graphic"><CircleHelp size={18} /></span><h3>No entries in this category.</h3><p>Try another range or add more history.</p></div>}</section>;
}
