import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Heart, Bell } from 'lucide-react';
import { useStore } from '../store.jsx';
import { initials } from '../lib/format.js';
import { Button, Logo, cx } from './ui.jsx';

const NAV = [
  ['/explore', 'Explore Properties'],
  ['/how-it-works', 'How It Works'],
  ['/about', 'About Us'],
  ['/contact', 'Contact'],
];
const HOME = { buyer: '/buyer', agent: '/agent', admin: '/admin' };

export function Header() {
  const { role, account, favourites, notifications, setRole } = useStore();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);
  const user = account(role);
  const unread = notifications[role]?.filter((n) => !n.read).length;

  return (
    <header className="site-header">
      <div className="container row between">
        <Logo />
        <nav className={cx('site-nav', open && 'open')}>
          {NAV.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          {!user && <NavLink to="/login" className="only-mobile">Login</NavLink>}
        </nav>
        <div className="row">
          {!user && (
            <>
              <Link to="/login" className="header-login">Login</Link>
              <Button to="/get-started" size="sm">Get Started</Button>
            </>
          )}
          {role === 'buyer' && (
            <>
              <Link to="/buyer/saved" className="icon-btn" aria-label="Saved properties"><Heart size={18} />{favourites.length > 0 && <sup>{favourites.length}</sup>}</Link>
              <Link to="/buyer/notifications" className="icon-btn" aria-label="Notifications"><Bell size={18} />{unread > 0 && <sup>{unread}</sup>}</Link>
            </>
          )}
          {user && (
            <div className="menu">
              <button type="button" className="avatar-btn" onClick={() => setMenu(!menu)} aria-expanded={menu}>
                <span className="avatar">{initials(user.name)}</span>
                <span className="hide-mobile">{user.name.split(' ')[0]}</span>
              </button>
              {menu && (
                <div className="menu-pop">
                  <Link to={HOME[role]}>My dashboard</Link>
                  <Link to="/explore">Explore properties</Link>
                  <Link to="/" onClick={() => setRole('guest')}>Log out</Link>
                </div>
              )}
            </div>
          )}
          <button type="button" className="icon-btn only-mobile" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo light />
            <p>A smarter way to discover properties, explore locations, and understand real estate opportunities across Pakistan.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/explore">Explore Properties</Link>
            <Link to="/explore?purpose=sale">Properties for Sale</Link>
            <Link to="/explore?purpose=rent">Properties for Rent</Link>
            <Link to="/explore?type=house">Houses</Link>
            <Link to="/explore?type=apartment">Apartments</Link>
            <Link to="/explore?type=plot">Plots</Link>
            <Link to="/explore?type=commercial">Commercial</Link>
          </div>
          <div>
            <h4>Company</h4>
            <Link to="/about">About Us</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/get-started">Get Started</Link>
            <Link to="/admin/login">Administrator</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 HomePulse. Demo preview with sample data.</span>
          <span>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
