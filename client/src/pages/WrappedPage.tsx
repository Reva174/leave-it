import { useMemo, useState } from 'react';
import { Download, Share2, Sparkles, Crown, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { useRecords } from '../hooks/useRecords';

function localMonth(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; }
function monthLabel(value: string) { return new Date(`${value}-01T12:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); }
function most(values: string[]) { const count = new Map<string, number>(); values.forEach((v) => count.set(v, (count.get(v) ?? 0) + 1)); return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'; }

export function WrappedPage() {
  const { records } = useRecords();
  const [month, setMonth] = useState(localMonth(new Date()));
  const previous = () => { const date = new Date(`${month}-01T12:00:00`); date.setMonth(date.getMonth() - 1); setMonth(localMonth(date)); };
  const next = () => { const date = new Date(`${month}-01T12:00:00`); date.setMonth(date.getMonth() + 1); setMonth(localMonth(date)); };
  const thisMonth = localMonth(new Date());
  const monthRecords = useMemo(() => records.filter((r) => r.createdAt.startsWith(month)), [records, month]);
  const stats = useMemo(() => {
    const outcomes = monthRecords.map((r) => r.feedback?.outcome ?? r.status).filter((o) => ['Approved', 'Rejected', 'Approved with modifications'].includes(o));
    const approvals = outcomes.filter((o) => o === 'Approved' || o === 'Approved with modifications').length;
    const ratings = monthRecords.flatMap((r) => r.feedback ? [r.feedback.funRating] : []);
    const productive = new Map<string, number>(); records.forEach((r) => { const key = r.createdAt.slice(0, 7); productive.set(key, (productive.get(key) ?? 0) + 1); });
    const bestMonth = [...productive].sort((a, b) => b[1] - a[1])[0]?.[0];
    const title = monthRecords.length >= 8 ? 'The Leave Legend' : monthRecords.length >= 6 ? 'The Master of Polite Requests' : monthRecords.length >= 4 ? 'The Diplomatic Professional' : 'The Corporate Escape Artist';
    return { count: monthRecords.length, approvalRate: outcomes.length ? Math.round(approvals / outcomes.length * 100) : null, mostType: most(monthRecords.map((r) => r.leaveType)), tone: most(monthRecords.map((r) => r.tone)), fun: ratings.length ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)) : null, reaction: most(monthRecords.flatMap((r) => r.feedback ? [r.feedback.hrReaction] : [])), bestMonth, title };
  }, [monthRecords, records]);
  const privacyText = `My LEAVE.IT ${monthLabel(month)} recap: ${stats.count} requests generated${stats.approvalRate === null ? '' : `, ${stats.approvalRate}% approval rate on resolved requests`}${stats.fun === null ? '' : `, ${stats.fun}/5 average fun rating`}. ${stats.title}.`;
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: `My LEAVE.IT Wrapped — ${monthLabel(month)}`, text: privacyText }); else { await navigator.clipboard.writeText(privacyText); alert('Privacy-safe recap copied.'); } } catch { /* user closed the share sheet */ }
  };
  const download = () => {
    const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1350); gradient.addColorStop(0, '#161126'); gradient.addColorStop(1, '#322051');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#b399ff'; ctx.beginPath(); ctx.arc(880, 220, 220, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = .13; ctx.fillRect(0, 0, 1080, 1350); ctx.globalAlpha = 1;
    ctx.fillStyle = '#f8f6ff'; ctx.font = '700 46px Arial'; ctx.fillText('LEAVE.IT WRAPPED', 90, 120);
    ctx.fillStyle = '#bcb6cd'; ctx.font = '500 30px Arial'; ctx.fillText(monthLabel(month).toUpperCase(), 90, 180);
    ctx.fillStyle = '#f8f6ff'; ctx.font = '700 66px Arial'; ctx.fillText(stats.title, 90, 350);
    ctx.fillStyle = '#cdbdff'; ctx.font = '700 145px Arial'; ctx.fillText(String(stats.count), 90, 590);
    ctx.fillStyle = '#f8f6ff'; ctx.font = '500 36px Arial'; ctx.fillText('requests generated', 100, 650);
    ctx.fillStyle = '#e4ddf4'; ctx.font = '500 34px Arial';
    ctx.fillText(`Approval rate: ${stats.approvalRate === null ? 'not enough outcomes' : `${stats.approvalRate}%`}`, 90, 800);
    ctx.fillText(`Average fun rating: ${stats.fun === null ? 'not rated' : `${stats.fun}/5`}`, 90, 870);
    ctx.fillStyle = '#bcb6cd'; ctx.font = '500 24px Arial'; ctx.fillText('A private snapshot of my own request history.', 90, 1220);
    ctx.fillStyle = '#b399ff'; ctx.font = '700 30px Arial'; ctx.fillText('Generate. Send. Report back.', 90, 1280);
    const link = document.createElement('a'); link.download = `leave-it-wrapped-${month}.png`; link.href = canvas.toDataURL('image/png'); link.click();
  };
  return <div className="wrapped-page"><SectionTitle eyebrow="YOUR MONTHLY RECAP" title="A month, professionally summarized." text="A playful look at your own activity. Built from your data, for your eyes." action={<div className="month-select"><button onClick={previous} aria-label="Previous month"><ArrowLeft size={15} /></button><span>{monthLabel(month)}</span><button disabled={month >= thisMonth} onClick={next} aria-label="Next month"><ArrowRight size={15} /></button></div>} />
    {stats.count < 3 ? <div className="wrapped-empty"><div className="wrapped-empty-orb"><Crown size={25} /></div><span className="eyebrow">NOT QUITE A RECAP YET</span><h2>Your story needs a few more chapters.</h2><p>We need at least three requests in {monthLabel(month)} to create a meaningful recap. You have {stats.count} so far.</p><div className="wrapped-sample"><span><Sparkles size={14} /> FOR YOUR FUTURE SELF</span><b>Generate. Send. Report back.</b><small>No stats until there’s enough real data to say something useful.</small></div></div> : <div className="wrapped-layout"><section className="wrapped-poster"><div className="poster-glow" /><div className="poster-head"><span><Sparkles size={15} /> YOUR MONTH IN REVIEW</span><span>LEAVE.IT / 01</span></div><div className="poster-title"><span>THE MONTHLY<br />DEBRIEF</span><h2>{stats.title}</h2></div><div className="poster-stats"><div><strong>{stats.count}</strong><span>REQUESTS<br />GENERATED</span></div><div><strong>{stats.approvalRate === null ? '—' : `${stats.approvalRate}%`}</strong><span>RESOLVED<br />APPROVAL RATE</span></div><div><strong>{stats.fun === null ? '—' : `${stats.fun}`}<i>/5</i></strong><span>AVERAGE<br />FUN RATING</span></div></div><div className="poster-footer"><span>{monthLabel(month).toUpperCase()}</span><span>YOUR HISTORY. YOURS ALONE.</span></div><span className="poster-star poster-star-a">✳</span><span className="poster-star poster-star-b">✦</span></section>
        <section className="wrapped-details"><div className="wrapped-data-card"><span className="eyebrow">YOUR PERSONAL HIGHLIGHTS</span><h2>The month had a tone.</h2><div className="wrap-highlight"><span className="highlight-icon lilac"><Sparkles size={16} /></span><div><small>YOUR MOST USED LEAVE TYPE</small><b>{stats.mostType}</b></div></div><div className="wrap-highlight"><span className="highlight-icon blue"><Sparkles size={16} /></span><div><small>YOUR GO-TO TONE</small><b>{stats.tone}</b></div></div><div className="wrap-highlight"><span className="highlight-icon amber"><ShieldCheck size={16} /></span><div><small>MOST COMMON HR REACTION</small><b>{stats.reaction}</b></div></div><div className="productive-callout"><Crown size={15} /><span><small>MOST PRODUCTIVE MONTH</small><b>{stats.bestMonth ? monthLabel(stats.bestMonth) : 'Not enough history yet'}</b></span></div></div><div className="wrapped-controls"><button className="button button-outline" onClick={share}><Share2 size={15} /> Share privacy-safe recap</button><button className="button button-primary" onClick={download}><Download size={15} /> Download recap image</button><p><ShieldCheck size={14} /> Shared recap leaves out your reasons, leave types, and HR reactions.</p></div></section></div>}
  </div>;
}
