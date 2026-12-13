import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button, Drawer, Empty, Field, Stat, Status, Tabs } from '../../components/ui.jsx';
import Chart, { SERIES, ShareList } from '../../components/Charts.jsx';
import { ListingTable, useMine } from './listings.jsx';

const WEEKS = ['1 Nov', '8 Nov', '15 Nov', '22 Nov', '29 Nov', 'Today'];
const PERIODS = {
  '7': { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], views: [82, 96, 90, 118, 104, 142, 131], inquiries: [1, 2, 1, 3, 2, 3, 2] },
  '30': { labels: ['3', '5', '7', '10', '12', '15', '17', '20', '22', '25', '27', '30'], views: [140, 190, 170, 250, 220, 300, 285, 330, 295, 350, 320, 380], inquiries: [2, 3, 3, 4, 6, 5, 4, 5, 7, 7, 6, 8] },
  '90': { labels: ['Sep', 'mid Sep', 'Oct', 'mid Oct', 'Nov', 'mid Nov', 'Dec'], views: [620, 840, 990, 1100, 1240, 1380, 1460], inquiries: [9, 12, 15, 17, 21, 24, 28] },
};

function InquiryTable({ rows, onOpen }) {
  const { listingById } = useMine();
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Buyer name</th><th>Property</th><th>Contact</th><th>Date</th><th>Status</th><th /></tr></thead>
        <tbody>
          {rows.map((q) => (
            <tr key={q.id}>
              <td><strong>{q.name}</strong></td>
              <td>{listingById(q.listingId)?.title ?? q.listingId}</td>
              <td>{q.email}<small>{q.phone.trim().length > 4 ? q.phone : 'Phone not provided'}</small></td>
              <td>{q.date}</td>
              <td><Status value={q.status} /></td>
              <td>{onOpen ? <button type="button" className="link" onClick={() => onOpen(q)}>Open</button> : <Link to={`/agent/inquiries?open=${q.id}`} className="link">Open</Link>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const useLeads = () => {
  const store = useMine();
  const ids = new Set(store.mine.map((l) => l.id));
  return { ...store, leads: store.inquiries.filter((q) => ids.has(q.listingId)) };
};

export function Overview() {
  const { mine, leads, account } = useLeads();
  const live = mine.filter((l) => l.status !== 'removed');
  const active = live.filter((l) => l.status === 'active');
  const views = live.reduce((s, l) => s + l.views, 0);
  return (
    <>
      <div className="page-head">
        <div><h1>Good to see you, {account('agent').name.split(' ')[0]}</h1><p className="muted">Here’s what’s happening with your properties today.</p></div>
        <Button to="/agent/add"><Plus size={16} /> Add New Property</Button>
      </div>
      <div className="grid grid-4">
        <Stat label="Total listings" value={live.length} note="All statuses" to="/agent/listings" />
        <Stat label="Active listings" value={active.length} note={`${Math.round((active.length / (live.length || 1)) * 100)}% of total`} to="/agent/listings" />
        <Stat label="Total inquiries" value={leads.length} note={`${leads.filter((q) => q.status === 'New').length} new`} to="/agent/inquiries" />
        <Stat label="Property views" value={views.toLocaleString()} note="All time" to="/agent/performance" />
      </div>
      <div className="cols cols-3">
        <section className="card card-pad"><h2>Views</h2><Chart labels={WEEKS} series={[{ name: 'Views', color: SERIES[0], values: [180, 240, 380, 360, 470, 520] }]} caption="Week" height={180} /></section>
        <section className="card card-pad"><h2>Inquiries</h2><Chart labels={WEEKS} series={[{ name: 'Inquiries', color: SERIES[1], values: [3, 5, 8, 7, 11, 12] }]} caption="Week" height={180} /></section>
        <section className="card card-pad">
          <div className="card-head"><h2>Expiring soon</h2><Link to="/agent/listings" className="link">View listings</Link></div>
          <p className="notice notice-amber"><span><strong>Two listings expire soon.</strong> Renew them before expiry to keep them visible.</span></p>
          <div className="quick-links">
            <Link to="/agent/add">Add New Property</Link>
            <Link to="/agent/listings">View All Listings</Link>
            <Link to="/agent/inquiries">Manage Inquiries</Link>
            <Link to="/agent/performance">View Performance</Link>
          </div>
        </section>
      </div>
      <section className="card">
        <div className="card-head card-pad"><h2>Recent inquiries</h2><Link to="/agent/inquiries" className="link">View all</Link></div>
        <InquiryTable rows={leads.slice(0, 4)} />
      </section>
      <section className="card">
        <div className="card-head card-pad"><h2>My recent listings</h2><Link to="/agent/listings" className="link">View all</Link></div>
        <ListingTable rows={live.slice(0, 4)} />
      </section>
    </>
  );
}

function InquiryDrawer({ inquiry, onClose }) {
  const { listingById, updateItem, toast } = useMine();
  const [status, setStatus] = useState(inquiry.status);
  const [note, setNote] = useState(inquiry.note);
  const l = listingById(inquiry.listingId);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${inquiry.name}\n${inquiry.email}\n${inquiry.phone}`);
      toast('Contact details copied');
    } catch {
      toast('Copy is not available in this browser');
    }
  };
  return (
    <Drawer
      eyebrow="Inquiry detail"
      title={inquiry.name}
      onClose={onClose}
      footer={<Button block onClick={() => { updateItem('inquiries', inquiry.id, { status, note }); toast('Inquiry updated'); onClose(); }}>Save changes</Button>}
    >
      <p className="muted small">{inquiry.email} {inquiry.phone && `· ${inquiry.phone}`}</p>
      {l && (
        <Link to={`/agent/listings/${l.id}`} className="list-row">
          <img src={l.photos[0]} alt="" />
          <div><strong>{l.title}</strong><small>{l.area}, {l.city}</small></div>
        </Link>
      )}
      <Field label="Status"><select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>{['New', 'Contacted', 'Responded', 'Closed'].map((s) => <option key={s}>{s}</option>)}</select></Field>
      <div className="message"><small>{inquiry.date}</small><p>{inquiry.message}</p></div>
      <Field label="Private notes"><textarea className="input" rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note visible only to your team" /></Field>
      <div className="grid grid-3 grid-tight">
        <Button variant="outline" size="sm" onClick={() => toast('Email is not connected in this demo')}>Email</Button>
        <Button variant="outline" size="sm" onClick={() => toast('Calling is not connected in this demo')}>Call</Button>
        <Button variant="outline" size="sm" onClick={copy}>Copy details</Button>
      </div>
    </Drawer>
  );
}

export function Inquiries() {
  const { leads } = useLeads();
  const [tab, setTab] = useState('All');
  const [open, setOpen] = useState(() => leads.find((q) => q.id === new URLSearchParams(window.location.search).get('open')) ?? null);
  const rows = leads.filter((q) => tab === 'All' || q.status === tab);
  return (
    <>
      <div className="page-head"><div><h1>Inquiries</h1><p className="muted">Manage buyer interest and stay connected with potential customers.</p></div></div>
      <Tabs value={tab} onChange={setTab} tabs={['All', 'New', 'Contacted', 'Responded', 'Closed'].map((s) => ({ id: s, label: s, count: s === 'All' ? leads.length : leads.filter((q) => q.status === s).length }))} />
      <div className="card">{rows.length ? <InquiryTable rows={rows} onOpen={setOpen} /> : <Empty title="No inquiries in this group" />}</div>
      {open && <InquiryDrawer key={open.id} inquiry={open} onClose={() => setOpen(null)} />}
    </>
  );
}

export function Performance() {
  const { mine, inquiriesFor } = useMine();
  const [period, setPeriod] = useState('30');
  const data = PERIODS[period];
  const views = data.views.reduce((a, b) => a + b, 0);
  const inquiries = data.inquiries.reduce((a, b) => a + b, 0);
  const active = mine.filter((l) => l.status === 'active').length;
  const top = [...mine].filter((l) => l.status === 'active').sort((a, b) => b.views - a.views).slice(0, 3);
  return (
    <>
      <div className="page-head">
        <div><h1>Performance</h1><p className="muted">Understand listing visibility and buyer interest. Sample figures.</p></div>
        <select className="input input-auto" value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>
      <div className="grid grid-4">
        <Stat label="Total views" value={views.toLocaleString()} />
        <Stat label="Total inquiries" value={inquiries} />
        <Stat label="Active listings" value={active} />
        <Stat label="Avg. views / listing" value={Math.round(views / (active || 1)).toLocaleString()} />
      </div>
      <div className="cols cols-2">
        <section className="card card-pad"><h2>Views over time</h2><Chart type="bar" labels={data.labels} series={[{ name: 'Views', color: SERIES[0], values: data.views }]} /></section>
        <section className="card card-pad"><h2>Inquiries over time</h2><Chart labels={data.labels} series={[{ name: 'Inquiries', color: SERIES[1], values: data.inquiries }]} /></section>
      </div>
      <div className="cols cols-2">
        <section className="card card-pad"><h2>Views by property type</h2><ShareList items={[['Houses', 48], ['Apartments', 28], ['Plots', 16], ['Commercial', 8]]} /></section>
        <section className="card card-pad">
          <div className="card-head"><h2>Top performing listings</h2><Link to="/agent/listings" className="link">View all</Link></div>
          {top.map((l, i) => (
            <Link key={l.id} to={`/agent/listings/${l.id}`} className="list-row">
              <b>{i + 1}</b>
              <img src={l.photos[0]} alt="" />
              <div><strong>{l.title}</strong><small>{l.views} views · {inquiriesFor(l)} inquiries</small></div>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}
