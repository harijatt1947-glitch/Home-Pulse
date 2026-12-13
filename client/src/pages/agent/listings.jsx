import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { TYPES, fullPrice, purposeLabel, sizeLabel, typeLabel, today } from '../../lib/format.js';
import { Button, Confirm, Empty, Status, Tabs } from '../../components/ui.jsx';

export const useMine = () => {
  const store = useStore();
  const mine = store.listings.filter((l) => l.ownerId === 'ahmed');
  const inquiriesFor = (id) => store.inquiries.filter((q) => q.listingId === id).length;
  return { ...store, mine, inquiriesFor: (l) => Math.max(l.inquiries ?? 0, inquiriesFor(l.id)) };
};

export function ListingTable({ rows }) {
  const { inquiriesFor } = useMine();
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Property</th><th>Purpose</th><th>Price</th><th>Views</th><th>Inquiries</th><th>Status</th><th /></tr></thead>
        <tbody>
          {rows.map((l) => (
            <tr key={l.id}>
              <td>
                <div className="cell-listing">
                  <img src={l.photos[0]} alt="" />
                  <span><strong>{l.title}</strong><small>{l.area}, {l.city}</small><small>Expires {l.status === 'active' ? l.expires : '—'}</small></span>
                </div>
              </td>
              <td>{purposeLabel(l.purpose)}</td>
              <td><strong>{fullPrice(l.price, l.purpose)}</strong></td>
              <td>{l.views}</td>
              <td>{inquiriesFor(l)}</td>
              <td><Status value={l.status} /></td>
              <td><Link to={`/agent/listings/${l.id}`} className="link">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TABS = [
  ['all', 'All'], ['draft', 'Draft'], ['active', 'Active'], ['pending', 'Pending Review'], ['rejected', 'Rejected'], ['expired', 'Expired'], ['closed', 'Sold / Rented'],
];
const inTab = (l, tab) => tab === 'all' || (tab === 'closed' ? l.status === 'sold' || l.status === 'rented' : l.status === tab);

export function MyListings() {
  const { mine } = useMine();
  const [params] = useSearchParams();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState(params.get('q') ?? '');
  const [purpose, setPurpose] = useState('');
  const [type, setType] = useState('');
  const [sort, setSort] = useState('new');
  const live = mine.filter((l) => l.status !== 'removed');
  const [lastParam, setLastParam] = useState(params.get('q'));
  if (params.get('q') !== lastParam) {
    setLastParam(params.get('q'));
    setQ(params.get('q') ?? '');
  }
  let rows = live.filter(
    (l) => inTab(l, tab) && (!purpose || l.purpose === purpose) && (!type || l.type === type) && `${l.title} ${l.area} ${l.city} ${l.id}`.toLowerCase().includes(q.toLowerCase()),
  );
  if (sort === 'price') rows = [...rows].sort((a, b) => b.price - a.price);
  if (sort === 'views') rows = [...rows].sort((a, b) => b.views - a.views);

  return (
    <>
      <div className="page-head">
        <div><h1>My Listings</h1><p className="muted">Manage, update, and monitor all your property listings.</p></div>
        <Button to="/agent/add"><Plus size={16} /> Add New Property</Button>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={TABS.map(([id, label]) => ({ id, label, count: live.filter((l) => inTab(l, id)).length }))} />
      <div className="toolbar">
        <label className="search-input"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title or location" aria-label="Search listings" /></label>
        <select className="input input-auto" value={purpose} onChange={(e) => setPurpose(e.target.value)} aria-label="Purpose">
          <option value="">For Sale / For Rent</option>
          <option value="sale">For Sale</option>
          <option value="rent">For Rent</option>
        </select>
        <select className="input input-auto" value={type} onChange={(e) => setType(e.target.value)} aria-label="Property type">
          <option value="">All property types</option>
          {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <select className="input input-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="new">Newest first</option>
          <option value="price">Highest price</option>
          <option value="views">Most viewed</option>
        </select>
      </div>
      <div className="card">{rows.length ? <ListingTable rows={rows} /> : <Empty title="No listings here" text="Try another tab or clear the search." />}</div>
      <p className="small muted right">Listings are valid for 60 days. Renewal reminders appear 7 days before expiry.</p>
    </>
  );
}

export function ListingDetail() {
  const { id } = useParams();
  const { listingById, updateListing, inquiriesFor, config, toast } = useMine();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const l = listingById(id);
  if (!l || l.ownerId !== 'ahmed') return <Empty title="Listing not found"><Button to="/agent/listings">Back to My Listings</Button></Empty>;

  const inquiries = inquiriesFor(l);
  const reached = { draft: 0, pending: 1, rejected: 2, active: 3, sold: 3, rented: 3, expired: 4, removed: 0 }[l.status];
  // A listing an administrator rejected or removed cannot be renewed back to life.
  const canRenew = l.status === 'active' || l.status === 'expired';
  const closedAs = l.purpose === 'rent' ? 'rented' : 'sold';
  const renew = () => {
    const until = new Date(Date.now() + config.validity * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    updateListing(l.id, { status: 'active', expires: until, submitted: today() });
    toast(`Listing renewed until ${until}`);
  };

  return (
    <>
      <div className="row end wrap">
        <Button to={`/property/${l.id}`} variant="outline" size="sm">View as buyer</Button>
        {l.status !== 'removed' && <Button to={`/agent/add?edit=${l.id}`} variant="outline" size="sm">{l.status === 'rejected' ? 'Edit & resubmit' : l.status === 'draft' ? 'Continue editing' : 'Edit'}</Button>}
        {canRenew && <Button size="sm" onClick={renew}>Renew listing</Button>}
      </div>
      {l.status === 'rejected' && <p className="notice notice-red"><span><strong>Rejected by the reviewer:</strong> {l.reason}</span></p>}

      <div className="card listing-hero">
        <div className="listing-photos">{l.photos.slice(0, 3).map((p) => <img key={p} src={p} alt="" />)}</div>
        <div>
          <Status value={l.status} />
          <h1>{l.title}</h1>
          <p className="muted">{l.area}, {l.city}</p>
          <p className="price-lg">{fullPrice(l.price, l.purpose)}</p>
          <dl className="spec">
            <div><dt>Purpose</dt><dd>{purposeLabel(l.purpose)}</dd></div>
            <div><dt>Type</dt><dd>{typeLabel(l.type)}</dd></div>
            <div><dt>Size</dt><dd>{sizeLabel(l.sqft, l.type)}</dd></div>
            <div><dt>Reference</dt><dd>{l.id}</dd></div>
          </dl>
        </div>
      </div>

      <div className="cols cols-2-1">
        <section className="card card-pad">
          <div className="card-head"><h2>Listing timeline</h2><span className="muted small">{l.status === 'active' ? `Expires ${l.expires}` : ''}</span></div>
          <div className="timeline-h">{['Submitted', 'Reviewed', 'Published', 'Expires'].map((s, i) => <span key={s} className={i < reached ? 'done' : ''}>{s}</span>)}</div>
        </section>
        <section className="card card-pad figures-row">
          <div><strong>{l.views}</strong><small>Views</small></div>
          <div><strong>{inquiries}</strong><small>Inquiries</small></div>
          <div><strong>{l.views ? ((inquiries / l.views) * 100).toFixed(1) : '0'}%</strong><small>Conversion</small></div>
        </section>
      </div>

      <div className="row end">
        {l.status === 'active' && <button type="button" className="link link-danger" onClick={() => setDialog('close')}>Mark as {closedAs}</button>}
        {l.status !== 'removed' && <button type="button" className="link link-danger" onClick={() => setDialog('delete')}>Delete listing</button>}
      </div>

      {dialog === 'close' && (
        <Confirm title={`Mark as ${closedAs}?`} text="The listing will be removed from the public map." confirmLabel="Confirm" onClose={() => setDialog(null)}
          onConfirm={() => { updateListing(l.id, { status: closedAs }); setDialog(null); toast(`Marked as ${closedAs}`); }} />
      )}
      {dialog === 'delete' && (
        <Confirm danger title="Delete this listing?" text="Buyers will no longer see it. This cannot be undone in the live product." confirmLabel="Delete" onClose={() => setDialog(null)}
          onConfirm={() => { updateListing(l.id, { status: 'removed' }); toast('Listing deleted'); navigate('/agent/listings'); }} />
      )}
    </>
  );
}
