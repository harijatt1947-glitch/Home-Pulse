import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Search, Bell, Share2, ChevronRight, Check } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Button, Confirm, Empty, Eyebrow, Field, PasswordInput, Stat, Status, Tabs, Toggle, changePassword, cx } from '../../components/ui.jsx';
import PropertyCard from '../../components/PropertyCard.jsx';
import MapArt from '../../components/MapArt.jsx';

const Head = ({ eyebrow, title, text, children }) => (
  <div className="page-head">
    <div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1>{title}</h1>
      {text && <p className="muted">{text}</p>}
    </div>
    {children}
  </div>
);

const useBuyer = () => {
  const store = useStore();
  const saved = store.favourites.map((id) => store.listingById(id)).filter(Boolean);
  const mine = store.inquiries.filter((q) => q.mine);
  return { ...store, saved, mine, notes: store.notifications.buyer };
};

// The buyer sees "Sent" until the agent responds.
const buyerStatus = (s) => (s === 'Responded' || s === 'Closed' ? 'Replied' : 'Sent');

function InquiryRow({ q }) {
  const { listingById } = useStore();
  const l = listingById(q.listingId);
  if (!l) return null;
  return (
    <div className="list-row">
      <img src={l.photos[0]} alt="" />
      <div>
        <strong>{l.title}</strong>
        <small>{l.area}, {l.city} · {q.date}</small>
        <small className="quote">“{q.message}”</small>
      </div>
      <Status value={buyerStatus(q.status)} />
      <Link to={`/property/${l.id}`} className="link">View listing</Link>
    </div>
  );
}

export function Overview() {
  const { saved, savedSearches, mine, notes, updateItem, account } = useBuyer();
  const last = savedSearches[0];
  return (
    <>
      <Head eyebrow="Overview" title={`Welcome back, ${account('buyer').name.split(' ')[0]}.`} text="Pick up your search and keep the places that matter in one view.">
        <Button to="/explore">Explore Properties</Button>
      </Head>
      <div className="grid grid-4">
        <Stat label="Saved properties" value={saved.length} icon={Heart} to="/buyer/saved" />
        <Stat label="Saved searches" value={savedSearches.length} icon={Search} to="/buyer/searches" />
        <Stat label="Unread notifications" value={notes.filter((n) => !n.read).length} icon={Bell} to="/buyer/notifications" />
        <Stat label="Inquiries sent" value={mine.length} icon={Share2} to="/buyer/inquiries" />
      </div>
      <div className="cols cols-2-1">
        <section className="card card-pad">
          <div className="card-head"><h2>Recently saved</h2><Link to="/buyer/saved" className="link">View all</Link></div>
          {saved.length ? (
            <div className="grid grid-3">{saved.slice(0, 3).map((l) => <PropertyCard key={l.id} listing={l} compact />)}</div>
          ) : <Empty title="Nothing saved yet" text="Tap the heart on any property to keep it here." />}
        </section>
        <section className="card card-pad">
          <div className="card-head"><h2>Active alerts</h2><Link to="/buyer/searches" className="link">Manage</Link></div>
          {savedSearches.map((s) => (
            <div key={s.id} className="toggle-row">
              <span><strong>{s.name}</strong><small>{s.frequency}</small></span>
              <Toggle checked={s.alerts} label={`Alerts for ${s.name}`} onChange={(alerts) => updateItem('savedSearches', s.id, { alerts })} />
            </div>
          ))}
          {!savedSearches.length && <p className="muted">No saved searches.</p>}
        </section>
      </div>
      <div className="cols cols-2-1">
        <section className="card card-pad">
          <div className="card-head"><h2>Recent inquiries</h2><Link to="/buyer/inquiries" className="link">View all</Link></div>
          {mine.slice(0, 3).map((q) => <InquiryRow key={q.id} q={q} />)}
          {!mine.length && <p className="muted">You have not sent any inquiries yet.</p>}
        </section>
        <section className="card card-pad stack">
          <MapArt />
          <div>
            <strong>Continue exploring</strong>
            <p className="muted small">{last?.summary ?? 'Lahore · For sale'}</p>
          </div>
          <Button to={`/explore?${last?.query ?? 'city=lahore'}`} block>Reopen map</Button>
        </section>
      </div>
    </>
  );
}

export function SavedProperties() {
  const { saved } = useBuyer();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('recent');
  let list = saved.filter((l) => `${l.title} ${l.area} ${l.city}`.toLowerCase().includes(q.toLowerCase()));
  if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
  return (
    <>
      <Head eyebrow="Your collection" title="Your Saved Properties" text="Keep your favourite properties together and revisit them whenever you need." />
      <div className="toolbar">
        <strong>{saved.length} saved {saved.length === 1 ? 'property' : 'properties'}</strong>
        <span className="row">
          <input className="input input-auto" placeholder="Search within saved" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input input-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="recent">Recently saved</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </span>
      </div>
      {list.length ? (
        <div className="grid grid-3">{list.map((l) => <PropertyCard key={l.id} listing={l} showMap />)}</div>
      ) : (
        <Empty title="No saved properties" text="Explore the map and save the homes you like.">
          <Button to="/explore">Explore Properties</Button>
        </Empty>
      )}
    </>
  );
}

export function SavedSearches() {
  const { savedSearches, updateItem, patch, toast } = useStore();
  const navigate = useNavigate();
  const [remove, setRemove] = useState(null);
  return (
    <>
      <Head eyebrow="Personalised alerts" title="Saved Searches & Alerts" text="Return to the areas you care about and choose how often HomePulse keeps you updated." />
      <div className="stack">
        {savedSearches.map((s) => (
          <article key={s.id} className="card search-card">
            <MapArt clusters={false} radius={s.kind === 'Radius search'} />
            <div>
              <p className="eyebrow">{s.kind}</p>
              <h3>{s.name}</h3>
              <p className="muted small">{s.summary}</p>
              {s.matches > 0 && <span className="badge badge-green">{s.matches} new matches</span>}
            </div>
            <div className="stack stack-sm">
              <label className="check"><input type="checkbox" checked={s.alerts} onChange={(e) => updateItem('savedSearches', s.id, { alerts: e.target.checked })} /> Alerts on</label>
              <select className="input" value={s.frequency} disabled={!s.alerts} onChange={(e) => updateItem('savedSearches', s.id, { frequency: e.target.value })} aria-label="Alert frequency">
                <option>Immediately</option>
                <option>Daily digest</option>
                <option>Weekly</option>
              </select>
              <button type="button" className="link" onClick={() => navigate(`/explore?${s.query}`)}>Open on map</button>
              <button type="button" className="link link-danger" onClick={() => setRemove(s)}>Delete</button>
            </div>
          </article>
        ))}
        {!savedSearches.length && (
          <Empty title="No saved searches" text="Set your filters on the map and choose “Save this search”.">
            <Button to="/explore">Explore Properties</Button>
          </Empty>
        )}
      </div>
      {remove && (
        <Confirm
          danger
          title="Delete saved search?"
          text={`“${remove.name}” and its alerts will be removed.`}
          confirmLabel="Delete"
          onClose={() => setRemove(null)}
          onConfirm={() => {
            patch((st) => ({ savedSearches: st.savedSearches.filter((x) => x.id !== remove.id) }));
            setRemove(null);
            toast('Saved search deleted');
          }}
        />
      )}
    </>
  );
}

export function Inquiries() {
  const { mine } = useBuyer();
  return (
    <>
      <Head eyebrow="Your conversations" title="My Inquiries" text="Track the property questions you have sent and return to each listing." />
      <section className="card card-pad">
        {mine.map((q) => <InquiryRow key={q.id} q={q} />)}
        {!mine.length && <Empty title="No inquiries yet" text="Send a question from any property page." />}
      </section>
    </>
  );
}

const ICONS = { bell: Bell, heart: Heart, check: Check, clock: Bell };

export function Notifications() {
  const { notes, readAll } = useBuyer();
  return (
    <>
      <Head eyebrow="Stay updated" title="Notifications" text="Property alerts, inquiry updates and important account news." />
      <div className="card-head">
        <h2>Recent</h2>
        <button type="button" className="link" onClick={() => readAll('buyer')}>Mark all as read</button>
      </div>
      <div className="card">
        {notes.map((n) => {
          const Icon = ICONS[n.icon] ?? Bell;
          return (
            <Link key={n.id} to={n.to} className={cx('note-row', !n.read && 'unread')}>
              <span className="stat-icon"><Icon size={16} /></span>
              <span><strong>{n.title}</strong><small>{n.body}</small><small>{n.time}</small></span>
              <ChevronRight size={16} />
            </Link>
          );
        })}
      </div>
    </>
  );
}

export function Account() {
  const { toast, setRole, reset, account, patch } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('Profile');
  const [close, setClose] = useState(false);
  const user = account('buyer');
  const save = (message) => (e) => {
    e.preventDefault();
    toast(message);
  };
  const saveProfile = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    patch((s) => ({ profiles: { ...s.profiles, buyer: { ...data, name: data.name.trim() || user.name } } }));
    toast('Profile saved');
  };
  return (
    <>
      <Head eyebrow="Your account" title="Profile & security" text="Manage your personal details, email and account security." />
      <Tabs value={tab} onChange={setTab} tabs={['Profile', 'Email address', 'Security', 'Close account']} />
      <div className="card card-pad form-card">
        {tab === 'Profile' && (
          <form className="stack" onSubmit={saveProfile}>
            <h3>Personal information</h3>
            <p className="muted small">Keep your details current so agents can respond to your inquiries.</p>
            <Field label="Full name"><input className="input" name="name" required defaultValue={user.name} /></Field>
            <Field label="Mobile number"><input className="input" name="phone" defaultValue={user.phone} /></Field>
            <div><button type="submit" className="btn btn-primary">Save changes</button></div>
          </form>
        )}
        {tab === 'Email address' && (
          <form className="stack" onSubmit={save('Verification link sent to the new address')}>
            <h3>Email address</h3>
            <p className="muted small">Current: {user.email} (verified)</p>
            <Field label="New email" hint="Changing email requires verification of the new address."><input className="input" type="email" required placeholder="new@example.com" /></Field>
            <div><button type="submit" className="btn btn-primary">Change email</button></div>
          </form>
        )}
        {tab === 'Security' && (
          <form className="stack" onSubmit={changePassword(toast)}>
            <h3>Change password</h3>
            <Field label="Current password"><PasswordInput required /></Field>
            <Field label="New password" hint="At least 8 characters including letters and numbers."><PasswordInput name="password" required minLength={8} /></Field>
            <div><button type="submit" className="btn btn-primary">Update password</button></div>
          </form>
        )}
        {tab === 'Close account' && (
          <div className="danger-box">
            <h3>Close account</h3>
            <p className="muted">This permanently removes your personal data, saved items, alerts and inquiry history.</p>
            <Button variant="danger" onClick={() => setClose(true)}>Close my account</Button>
          </div>
        )}
      </div>
      {close && (
        <Confirm
          danger
          title="Close your account?"
          text="In this demo, closing the account resets all sample data."
          confirmLabel="Close account"
          onClose={() => setClose(false)}
          onConfirm={() => {
            reset();
            setRole('guest');
            navigate('/');
          }}
        />
      )}
    </>
  );
}
