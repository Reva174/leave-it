import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, ArrowUpRight, BarChart3, Boxes, CircleUserRound, Crown, LayoutDashboard, LogOut, Plus, Sparkles, WandSparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/generate', label: 'New request', icon: Plus },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/wrapped', label: 'Wrapped', icon: Crown },
  { to: '/app/play', label: 'Play room', icon: Boxes },
  { to: '/app/history', label: 'Hall of fame', icon: Activity }
];

export function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  return <div className="app-shell">
    <aside className="sidebar">
      <NavLink to="/app" className="brand"><span className="brand-mark"><WandSparkles size={19} /></span><span>LEAVE<span className="brand-dot">.</span>IT</span></NavLink>
      <div className="workspace-chip"><span className="status-dot" /> YOUR WORKSPACE <ArrowUpRight size={13} /></div>
      <nav className="side-nav">{nav.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{label === 'New request' && <span className="nav-key">N</span>}</NavLink>)}</nav>
      <div className="sidebar-promo"><div className="promo-icon"><Sparkles size={17} /></div><strong>Make it sound employable.</strong><p>Same truth. Better punctuation.</p><NavLink to="/app/generate" className="promo-link">Write a request <ArrowUpRight size={14} /></NavLink></div>
      <div className="sidebar-user"><button className="profile-button" onClick={() => navigate('/app/profile')}><span className="avatar">{user?.name.slice(0, 1).toUpperCase() ?? 'L'}</span><span className="user-copy"><b>{user?.name}</b><small>{user?.mode === 'local' ? 'Private local mode' : user?.email}</small></span><CircleUserRound size={16} /></button><button className="logout-icon" aria-label="Sign out" onClick={() => void signOut().then(() => navigate('/'))}><LogOut size={16} /></button></div>
    </aside>
    <main className="app-main">
      <header className="topbar"><div><span className="eyebrow">YOUR PERSONAL LEAVE DESK</span><span className="topbar-title">Ready when you are.</span></div><NavLink className="topbar-cta" to="/app/generate"><Plus size={16} /> New request</NavLink></header>
      <div className="page-content"><Outlet /></div>
      <nav className="mobile-nav" aria-label="Mobile navigation">{nav.slice(0, 5).map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} aria-label={label} className={({ isActive }) => `mobile-link ${isActive ? 'active' : ''}`}><Icon size={19} /><span>{label}</span></NavLink>)}</nav>
    </main>
  </div>;
}
