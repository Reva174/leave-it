import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, Download, LogOut, Shield, ShieldAlert, SlidersHorizontal, Trash2, UserRound } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { useAuth } from '../context/AuthContext';
import { useRecords } from '../hooks/useRecords';
import { clearLocalAccount } from '../lib/localStore';
import { deleteAccount, getPreferences, savePreferences } from '../services/api';
import type { Tone } from '../types';

const tones: Tone[] = ['Professional and polite', 'Formal HR language', 'Short and direct', 'Diplomatic', 'Extremely formal', 'Friendly but professional'];
const formats = ['Formal email', 'Short email', 'WhatsApp message', 'Professional chat message'];
type Preferences = { preferredTone: string; preferredFormat: string; theme: string };

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const { records } = useRecords();
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState<Preferences>({ preferredTone: 'Professional and polite', preferredFormat: 'Formal email', theme: 'dark' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (user) void getPreferences(user).then((loaded) => setPreferences((current) => ({ ...current, ...loaded }))).catch(() => undefined); }, [user]);
  const save = async () => { if (!user) return; setSaving(true); setNotice(''); setError(''); try { await savePreferences(user, preferences); setNotice('Preferences saved.'); } catch (err) { setError(err instanceof Error ? err.message : 'Could not save preferences.'); } finally { setSaving(false); } };
  const exportData = () => {
    const safe = records.map(({ id, leaveType, duration, startDate, endDate, recipient, format, tone, intensity, originalReason, generatedSubject, generatedMessage, status, createdAt, sentAt, feedback }) => ({ id, leaveType, duration, startDate, endDate, recipient, format, tone, intensity, originalReason, generatedSubject, generatedMessage, status, createdAt, sentAt, feedback }));
    const blob = new Blob([JSON.stringify({ account: user?.email, exportedAt: new Date().toISOString(), leaveRequests: safe }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'leave-it-my-data.json'; link.click(); URL.revokeObjectURL(url);
  };
  const removeAccount = async () => {
    if (!user || !window.confirm('Delete your account and all of its leave requests and feedback? This cannot be undone.')) return;
    try { await deleteAccount(user); clearLocalAccount(user.id); await signOut(); navigate('/'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not delete the account.'); }
  };
  return <div className="profile-page"><SectionTitle eyebrow="YOUR ACCOUNT, YOUR SETTINGS" title="The control room." text="Your preferences and private data, all in one place." />
    <div className="profile-layout"><div className="profile-main"><section className="panel profile-card"><div className="profile-identity"><span className="profile-avatar-large">{user?.name.slice(0, 1).toUpperCase()}</span><div><span className="eyebrow">YOUR ACCOUNT</span><h2>{user?.name}</h2><p>{user?.email}</p></div><span className={`mode-badge ${user?.mode}`}>{user?.mode === 'local' ? 'LOCAL ONLY' : 'SYNCED ACCOUNT'}</span></div><div className="profile-divider" /><div className="identity-details"><div><UserRound size={15} /><span>Display name</span><b>{user?.name}</b></div><div><Shield size={15} /><span>Data location</span><b>{user?.mode === 'local' ? 'This browser' : 'Your private account'}</b></div><div><Bell size={15} /><span>Request history</span><b>{records.length} record{records.length === 1 ? '' : 's'}</b></div></div></section>
      <section className="panel preferences-card"><div className="panel-heading"><div><span className="eyebrow">MAKE IT YOUR DEFAULT</span><h2><SlidersHorizontal size={17} /> Preferences</h2></div></div><label>Preferred tone<select value={preferences.preferredTone} onChange={(e) => setPreferences({ ...preferences, preferredTone: e.target.value })}>{tones.map((tone) => <option key={tone}>{tone}</option>)}</select></label><label>Preferred format<select value={preferences.preferredFormat} onChange={(e) => setPreferences({ ...preferences, preferredFormat: e.target.value })}>{formats.map((format) => <option key={format}>{format}</option>)}</select></label><label>Appearance<select value={preferences.theme} onChange={(e) => setPreferences({ ...preferences, theme: e.target.value })}><option value="dark">After-hours dark</option><option value="light" disabled>Light (coming soon)</option></select></label><button disabled={saving} onClick={() => void save()} className="button button-primary save-preferences">{saving ? 'Saving…' : 'Save preferences'} <Check size={15} /></button>{notice && <div className="form-notice">{notice}</div>}{error && <div className="form-error">{error}</div>}</section>
      <section className="panel privacy-card"><div className="panel-heading"><div><span className="eyebrow">YOUR DATA BELONGS TO YOU</span><h2><ShieldAlert size={17} /> Privacy controls</h2></div></div><p>Export your request history as JSON. You can delete any request from your history, or remove your account and its records.</p><button className="button button-outline" onClick={exportData}><Download size={15} /> Export my data</button></section>
    </div><aside className="profile-aside"><div className="account-note"><span className="note-icon"><Shield size={18} /></span><span className="eyebrow">PRIVATE BY DESIGN</span><h3>Your reasons stay yours.</h3><p>Only your account can access your leave history. No public leaderboard uses your personal details.</p><div className="privacy-check"><Check size={14} /> Private leave history</div><div className="privacy-check"><Check size={14} /> Delete individual records</div><div className="privacy-check"><Check size={14} /> Export your data any time</div></div><button className="button button-danger" onClick={() => void removeAccount()}><Trash2 size={15} /> Delete account and data</button><button className="profile-logout" onClick={() => void signOut().then(() => navigate('/'))}><LogOut size={15} /> Sign out</button></aside></div>
  </div>;
}
