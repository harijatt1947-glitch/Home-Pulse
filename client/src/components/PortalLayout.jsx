import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, List, PlusCircle, MessageSquare, TrendingUp, User, ShieldCheck, Settings, LifeBuoy,
  Home, Users, Flag, Map, SlidersHorizontal, LineChart, Clock, LogOut, Menu, Bell, Search,
} from 'lucide-react';
import { useStore } from '../store.jsx';
import { initials } from '../lib/format.js';
import { Logo, cx } from './ui.jsx';

const MENUS = {
  agent: [
    ['Main', [
      ['/agent', 'Overview', LayoutDashboard],
      ['/agent/listings', 'My Listings', List],
      ['/agent/add', 'Add New Property', PlusCircle],
      ['/agent/inquiries', 'Inquiries', MessageSquare, 'inquiries'],
      ['/agent/performance', 'Performance', TrendingUp],
    ]],
    ['Account', [
      ['/agent/profile', 'My Profile', User],
      ['/agent/verification', 'Verification Status', ShieldCheck],
      ['/agent/settings', 'Settings', Settings],
      ['/agent/help', 'Help & Support', LifeBuoy],
    ]],
  ],
  admin: [
    ['Overview', [['/admin', 'Dashboard', LayoutDashboard]]],
    ['Management', [
      ['/admin/verification', 'Agent Verification', ShieldCheck, 'applications'],
      ['/admin/listings', 'Listings Moderation', Home, 'listings'],
      ['/admin/users', 'User Management', Users],
      ['/admin/reports', 'Reports', Flag, 'reports'],
    ]],
    ['Location & Map', [
      ['/admin/locations', 'Location Management', Map],
      ['/admin/clusters', 'Cluster Configuration', SlidersHorizontal],
    ]],
    ['Insights', [
      ['/admin/analytics', 'Analytics', LineChart],
      ['/admin/audit', 'Audit Logs', Clock],
    ]],
    ['Account', [
      ['/admin/settings', 'Settings', Settings],
      ['/admin/help', 'Help & Support', LifeBuoy],
    ]],
  ],
};

export default function PortalLayout({ kind }) {
  const store = useStore();
  const { setRole, account, inquiries, applications, listings, reports, notifications, readAll } = store;
  const [open, setOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const [query, setQuery] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = account(kind);

  useEffect(() => {
    setOpen(false);
    setBell(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const badges = {
    inquiries: inquiries.filter((q) => q.status === 'New').length,
    applications: applications.filter((a) => a.status === 'Pending').length,
    listings: listings.filter((l) => l.status === 'pending').length,
    reports: reports.filter((r) => r.status === 'Pending').length,
  };
  const current = MENUS[kind].flatMap(([, items]) => items).filter(([to]) => pathname === to || pathname.startsWith(`${to}/`)).at(-1);
  const title = current?.[1] ?? 'Overview';
  const notes = notifications[kind] ?? [];
  const search = (e) => {
    e.preventDefault();
    const base = kind === 'admin' ? '/admin/listings' : '/agent/listings';
    navigate(`${base}?q=${encodeURIComponent(query)}`);
    setQuery('');
  };

  return (
    <div className={cx('portal', `portal-${kind}`)}>
      <aside className={cx('sidebar', open && 'open')}>
        <Logo light admin={kind === 'admin' ? 'Admin panel' : 'Agent / Owner'} />
        <nav>
          {MENUS[kind].map(([group, items]) => (
            <div key={group}>
              <p className="side-title">{group}</p>
              {items.map(([to, label, Icon, badge]) => (
                <NavLink key={to} to={to} end={to === `/${kind}`}>
                  <Icon size={16} />
                  <span>{label}</span>
                  {badges[badge] > 0 && <b>{badges[badge]}</b>}
                </NavLink>
              ))}
            </div>
          ))}
          <Link to={kind === 'admin' ? '/admin/login' : '/'} onClick={() => setRole('guest')}><LogOut size={16} /><span>Logout</span></Link>
        </nav>
        <div className="side-user">
          <span className="avatar">{initials(user.name)}</span>
          <span><strong>{user.name}</strong><small>{user.title}</small></span>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="portal-body">
        <header className="topbar">
          <button type="button" className="icon-btn menu-toggle" onClick={() => setOpen(true)} aria-label="Menu"><Menu size={20} /></button>
          <div className="topbar-title">
            <small>{kind === 'admin' ? 'Admin' : 'Agent workspace'}</small>
            <strong>{title}</strong>
          </div>
          <form className="topbar-search" onSubmit={search}>
            <Search size={15} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search listings…" aria-label="Search listings" />
          </form>
          <div className="menu">
            <button type="button" className="icon-btn" onClick={() => setBell(!bell)} aria-label="Notifications">
              <Bell size={18} />
              {notes.some((n) => !n.read) && <sup>{notes.filter((n) => !n.read).length}</sup>}
            </button>
            {bell && (
              <div className="menu-pop menu-notes">
                {notes.length === 0 && <p className="muted">No new notifications.</p>}
                {notes.map((n) => (
                  <Link key={n.id} to={n.to} className={n.read ? '' : 'unread'}>
                    <strong>{n.title}</strong>
                    <small className="block">{n.body}</small>
                    <small>{n.time}</small>
                  </Link>
                ))}
                {notes.length > 0 && <button type="button" className="link" onClick={() => readAll(kind)}>Mark all as read</button>}
              </div>
            )}
          </div>
          <Link to="/explore" className="avatar" title="View website">{initials(user.name)}</Link>
        </header>
        <main className="portal-main">
          <Suspense fallback={<div className="loading">Loading…</div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
