import { NavLink, Outlet } from 'react-router-dom';
import { Header, Footer } from './PublicLayout.jsx';

const NAV = [
  ['/buyer', 'Overview'],
  ['/buyer/saved', 'Saved Properties'],
  ['/buyer/searches', 'Saved Searches & Alerts'],
  ['/buyer/inquiries', 'My Inquiries'],
  ['/buyer/notifications', 'Notifications'],
  ['/buyer/account', 'My Account'],
];

export default function BuyerLayout() {
  return (
    <>
      <Header />
      <div className="buyer">
        <aside className="buyer-side">
          <p className="side-title">Buyer dashboard</p>
          {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/buyer'}>{label}</NavLink>)}
        </aside>
        <main className="buyer-main">
          <Outlet />
        </main>
      </div>
      <Footer />
    </>
  );
}
