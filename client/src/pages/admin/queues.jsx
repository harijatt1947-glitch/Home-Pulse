import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, ShieldCheck, Flag } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { AGENTS } from '../../data/listings.js';
import { fullPrice, purposeLabel, shortPrice, sizeLabel, initials } from '../../lib/format.js';
import { Button, Confirm, Drawer, Status, cx } from '../../components/ui.jsx';
import { Details, PageHead, Queue, Section } from './shared.jsx';

const Person = ({ name, tag }) => (
  <span className="cell-person"><span className="avatar">{initials(name)}</span><strong>{name}</strong>{tag && <span className="badge badge-blue">{tag}</span>}</span>
);

const NOTICE = 'This action will be recorded in the audit log and the affected user will be notified.';
const CHECKS = ['Name matches the document', 'Document is legible', 'Document is valid', 'Licence is valid'];

function ApplicationDrawer({ app, onClose }) {
  const { updateItem, patch, log, toast } = useStore();
  const [checks, setChecks] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [dialog, setDialog] = useState(null);
  const decide = (status, reason) => {
    updateItem('applications', app.id, { status });
    patch((s) => ({ users: s.users.map((u) => (u.email === app.email ? { ...u, verification: status } : u)) }));
    log({ action: status === 'Verified' ? 'Agent Approved' : 'Agent Rejected', target: 'Application', targetId: app.id, note: reason || `${app.name} verified`, before: `Status: ${app.status}`, after: `Status: ${status}` });
    toast(`${app.name} ${status === 'Verified' ? 'approved' : 'rejected'}`);
    onClose();
  };
  const view = (doc) => {
    log({ action: 'Document Viewed', target: 'Application', targetId: app.id, note: `${doc} viewed` });
    toast('Demo application: no real document attached');
  };
  const pending = app.status === 'Pending';
  return (
    <Drawer
      eyebrow="Review verification"
      title={app.name}
      onClose={onClose}
      footer={pending && (
        <div className="row end">
          <Button variant="danger" onClick={() => setDialog('reject')}>Reject Application</Button>
          <Button onClick={() => setDialog('approve')} disabled={checks.length < CHECKS.length} title={checks.length < CHECKS.length ? 'Complete the checklist first' : undefined}>Approve Application</Button>
        </div>
      )}
    >
      <p className="notice"><Lock size={15} /><span>Identity documents are protected. Every document view and CNIC reveal is recorded in Audit Logs.</span></p>
      <Section title="Overview">
        <Details items={[['Account type', app.type], ['Email', app.email], ['Submitted', app.date], ['Status', <Status key="s" value={app.status} />]]} />
      </Section>
      <Section title="Identity documents">
        <div className="grid grid-2 grid-tight">
          {['CNIC front', 'CNIC back'].map((d) => <button key={d} type="button" className="doc" onClick={() => view(d)}><ShieldCheck size={18} /><strong>{d}</strong><small>View document</small></button>)}
        </div>
        <p className="row between small">
          <span>CNIC number <strong>{revealed ? app.cnic : `${app.cnic.slice(0, 5)}-•••••••-${app.cnic.slice(-1)}`}</strong></span>
          {!revealed && <button type="button" className="link" onClick={() => { setRevealed(true); log({ action: 'CNIC Revealed', target: 'Application', targetId: app.id, note: `${app.name}` }); }}>Reveal</button>}
        </p>
      </Section>
      {pending && (
        <Section title="Review checklist">
          {CHECKS.map((c) => (
            <label key={c} className="check"><input type="checkbox" checked={checks.includes(c)} onChange={(e) => setChecks(e.target.checked ? [...checks, c] : checks.filter((x) => x !== c))} /> {c}</label>
          ))}
          <p className="small muted">Tick every item to enable approval.</p>
        </Section>
      )}
      {dialog === 'approve' && <Confirm title="Approve application?" text={NOTICE} confirmLabel="Confirm approval" onClose={() => setDialog(null)} onConfirm={() => decide('Verified')} />}
      {dialog === 'reject' && <Confirm danger title="Reject application?" text={NOTICE} reasonLabel="Reason" confirmLabel="Confirm rejection" onClose={() => setDialog(null)} onConfirm={(r) => decide('Rejected', r)} />}
    </Drawer>
  );
}

export function AgentVerification() {
  const { applications } = useStore();
  const [open, setOpen] = useState(null);
  return (
    <>
      <PageHead title="Agent Verification" text="Review identity and professional documents before approving agent and owner accounts." />
      <Queue
        rows={applications}
        searchText={(a) => `${a.name} ${a.email}`}
        onOpen={setOpen}
        tabs={[
          { id: 'all', label: 'All', stat: 'Total applications' },
          { id: 'pending', label: 'Pending', stat: 'Pending review', match: (a) => a.status === 'Pending' },
          { id: 'verified', label: 'Verified', stat: 'Verified', match: (a) => a.status === 'Verified' },
          { id: 'rejected', label: 'Rejected', stat: 'Rejected', match: (a) => a.status === 'Rejected' },
        ]}
        columns={[
          ['Applicant', (a) => <Person name={a.name} tag={a.resubmitted && 'Resubmitted'} />],
          ['Account type', (a) => a.type],
          ['Email', (a) => a.email],
          ['Submission date', (a) => a.date],
          ['Status', (a) => <Status value={a.status} />],
        ]}
      />
      {open && <ApplicationDrawer app={open} onClose={() => setOpen(null)} />}
    </>
  );
}

const ownerName = (l) => AGENTS[l.ownerId]?.agency ?? 'Owner';

function ListingDrawer({ listing: l, onClose }) {
  const { listings, updateListing, patch, log, config, toast } = useStore();
  const [dialog, setDialog] = useState(null);
  const [compare, setCompare] = useState(false);
  const duplicates = listings
    .filter((x) => x.id !== l.id && x.status === 'active' && x.areaId === l.areaId && x.type === l.type && x.purpose === l.purpose && Math.abs(x.price - l.price) / l.price < 0.1)
    .slice(0, 3);
  const notify = (title, body) =>
    l.ownerId === 'ahmed' && patch((s) => ({ notifications: { ...s.notifications, agent: [{ id: `a${Date.now()}`, icon: 'bell', title, body, time: 'Just now', read: false, to: `/agent/listings/${l.id}` }, ...s.notifications.agent] } }));
  const decide = (kind, reason) => {
    const until = new Date(Date.now() + config.validity * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const changes = { approve: { status: 'active', expires: until }, reject: { status: 'rejected', reason }, remove: { status: 'removed', reason } }[kind];
    const action = { approve: 'Listing Approved', reject: 'Listing Rejected', remove: 'Listing Removed' }[kind];
    updateListing(l.id, changes);
    log({ action, target: 'Listing', targetId: l.id, note: reason || l.title, before: `Status: ${l.status}`, after: `Status: ${changes.status}` });
    notify(action, kind === 'approve' ? `${l.title} is now live.` : `${l.title}: ${reason}`);
    toast(action);
    onClose();
  };
  return (
    <Drawer
      eyebrow="Review listing"
      title={l.title}
      onClose={onClose}
      footer={
        l.status === 'pending' ? (
          <div className="row end">
            <Button variant="danger" onClick={() => setDialog('reject')}>Reject Listing</Button>
            <Button onClick={() => setDialog('approve')}>Approve Listing</Button>
          </div>
        ) : l.status === 'active' ? (
          <div className="row end"><Button variant="danger" onClick={() => setDialog('remove')}>Remove Listing</Button></div>
        ) : null
      }
    >
      <Section title="Overview">
        <Details items={[['Agent / owner', ownerName(l)], ['Location', `${l.area}, ${l.city}`], ['Purpose', purposeLabel(l.purpose)], ['Price', fullPrice(l.price, l.purpose)], ['Size', sizeLabel(l.sqft, l.type)], ['Status', <Status key="s" value={l.status} />]]} />
      </Section>
      <Section title="Listing review">
        <div className="drawer-photos">{l.photos.slice(0, 3).map((p) => <img key={p} src={p} alt="" />)}</div>
        <p className="small muted">{l.description}</p>
        <Link to={`/property/${l.id}`} className="link">Open buyer preview</Link>
        <Button variant="outline" block onClick={() => setCompare(!compare)}>Compare possible duplicates ({duplicates.length})</Button>
        {compare && duplicates.map((d) => (
          <Link key={d.id} to={`/property/${d.id}`} className="list-row">
            <img src={d.photos[0]} alt="" />
            <div><strong>{d.title}</strong><small>{d.id} · PKR {shortPrice(d.price)} · {sizeLabel(d.sqft, d.type)}</small></div>
          </Link>
        ))}
        {compare && !duplicates.length && <p className="small muted">No similar active listings found.</p>}
      </Section>
      {dialog === 'approve' && <Confirm title="Approve listing?" text={NOTICE} confirmLabel="Confirm approval" onClose={() => setDialog(null)} onConfirm={() => decide('approve')} />}
      {dialog === 'reject' && <Confirm danger title="Reject listing?" text={NOTICE} reasonLabel="Reason" confirmLabel="Confirm rejection" onClose={() => setDialog(null)} onConfirm={(r) => decide('reject', r)} />}
      {dialog === 'remove' && <Confirm danger title="Remove listing?" text={NOTICE} reasonLabel="Reason" confirmLabel="Confirm removal" onClose={() => setDialog(null)} onConfirm={(r) => decide('remove', r)} />}
    </Drawer>
  );
}

const ORDER = { pending: 0, rejected: 1, expired: 2 };

export function Moderation() {
  const { listings } = useStore();
  const [params] = useSearchParams();
  const [open, setOpen] = useState(null);
  const rows = listings.filter((l) => l.status !== 'draft').sort((a, b) => (ORDER[a.status] ?? 3) - (ORDER[b.status] ?? 3));
  const by = (...s) => (l) => s.includes(l.status);
  return (
    <>
      <PageHead title="Listings Moderation" text="Review and moderate property listings published on HomePulse." />
      <Queue
        key={params.get('q') ?? ''}
        initialQuery={params.get('q') ?? ''}
        rows={rows}
        searchText={(l) => `${l.title} ${l.area} ${l.city} ${l.id}`}
        onOpen={setOpen}
        tabs={[
          { id: 'all', label: 'All', stat: 'Total listings' },
          { id: 'pending', label: 'Pending Review', stat: 'Pending review', match: by('pending') },
          { id: 'active', label: 'Active', stat: 'Active', match: by('active') },
          { id: 'rejected', label: 'Rejected', match: by('rejected') },
          { id: 'expired', label: 'Expired', stat: 'Expired', match: by('expired') },
          { id: 'closed', label: 'Sold / Rented', match: by('sold', 'rented') },
          { id: 'removed', label: 'Removed', stat: 'Removed', match: by('removed') },
        ]}
        columns={[
          ['Listing', (l) => <div className="cell-listing"><img src={l.photos[0]} alt="" /><span><strong>{l.title}</strong><small>{l.id}</small></span></div>],
          ['Agent / owner', ownerName],
          ['Location', (l) => `${l.area}, ${l.city}`],
          ['Purpose', (l) => purposeLabel(l.purpose)],
          ['Price', (l) => `PKR ${shortPrice(l.price)}`],
          ['Status', (l) => <Status value={l.status} />],
        ]}
      />
      {open && <ListingDrawer listing={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function UserDrawer({ user, onClose }) {
  const { listings, updateItem, log, toast } = useStore();
  const owned = listings.filter((l) => l.ownerId === user.ownerId && l.status === 'active').length;
  const [dialog, setDialog] = useState(null);
  const apply = (action, status, reason) => {
    if (status) updateItem('users', user.id, { status });
    log({ action, target: 'User', targetId: user.id, note: reason || user.name, ...(status && { before: `Status: ${user.status}`, after: `Status: ${status}` }) });
    toast(`${action}: ${user.name}`);
    onClose();
  };
  return (
    <Drawer
      eyebrow="Review user"
      title={user.name}
      onClose={onClose}
      footer={
        <div className="row end wrap">
          {user.status === 'Active' ? (
            <>
              <Button variant="danger" onClick={() => setDialog('suspend')}>Suspend</Button>
              <Button variant="outline" onClick={() => setDialog('block')}>Block</Button>
            </>
          ) : <Button variant="outline" onClick={() => setDialog('reactivate')}>Reactivate</Button>}
          <Button onClick={() => setDialog('signout')}>Force Sign Out</Button>
        </div>
      }
    >
      <Section title="Overview">
        <Details items={[['Account type', user.type], ['Email', user.email], ['Verification', user.verification], ['Account status', <Status key="s" value={user.status} />]]} />
      </Section>
      {owned > 0 && (
        <p className="notice notice-amber"><span><strong>{owned} active listing{owned > 1 ? 's' : ''}.</strong> {user.status === 'Active' ? 'Suspending or blocking this account hides them from buyers until it is reactivated.' : 'They are hidden from buyers until the account is reactivated.'}</span></p>
      )}
      {dialog === 'suspend' && <Confirm danger title="Suspend account?" text={NOTICE} reasonLabel="Reason" confirmLabel="Confirm suspend" onClose={() => setDialog(null)} onConfirm={(r) => apply('User Suspended', 'Suspended', r)} />}
      {dialog === 'block' && <Confirm danger title="Block account?" text={NOTICE} reasonLabel="Reason" confirmLabel="Confirm block" onClose={() => setDialog(null)} onConfirm={(r) => apply('User Blocked', 'Blocked', r)} />}
      {dialog === 'reactivate' && <Confirm title="Reactivate account?" text={NOTICE} confirmLabel="Confirm reactivation" onClose={() => setDialog(null)} onConfirm={() => apply('User Reactivated', 'Active')} />}
      {dialog === 'signout' && <Confirm danger title="Force sign out?" text="All of this user's sessions will end. The action is recorded in the audit log." confirmLabel="Confirm sign out" onClose={() => setDialog(null)} onConfirm={() => apply('User Signed Out')} />}
    </Drawer>
  );
}

export function UserManagement() {
  const { users } = useStore();
  const [open, setOpen] = useState(null);
  return (
    <>
      <PageHead title="User Management" text="Manage registered buyers, agents, owners, and platform accounts." />
      <Queue
        rows={users}
        searchText={(u) => `${u.name} ${u.email}`}
        onOpen={setOpen}
        tabs={[
          { id: 'all', label: 'All', stat: 'Total users' },
          { id: 'buyers', label: 'Buyers', stat: 'Buyers', match: (u) => u.type === 'Buyer' },
          { id: 'agents', label: 'Agents / Owners', stat: 'Agents / Owners', match: (u) => u.type !== 'Buyer' },
          { id: 'active', label: 'Active', match: (u) => u.status === 'Active' },
          { id: 'suspended', label: 'Suspended', stat: 'Suspended', match: (u) => u.status === 'Suspended' },
          { id: 'blocked', label: 'Blocked', stat: 'Blocked', match: (u) => u.status === 'Blocked' },
        ]}
        columns={[
          ['User', (u) => <Person name={u.name} />],
          ['Email', (u) => u.email],
          ['Account type', (u) => u.type],
          ['Verification', (u) => (u.verification === '—' ? '—' : <Status value={u.verification} />)],
          ['Account status', (u) => <Status value={u.status} />],
        ]}
      />
      {open && <UserDrawer user={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function ReportDrawer({ report, onClose }) {
  const { reports, listingById, updateItem, updateListing, log, toast } = useStore();
  const [dialog, setDialog] = useState(null);
  const [remove, setRemove] = useState(false);
  const l = listingById(report.listingId);
  const related = reports.filter((r) => r.listingId === report.listingId && r.id !== report.id).length;
  const open = report.status === 'Pending' || report.status === 'Under Review';
  const close = (status, note) => {
    updateItem('reports', report.id, { status, note });
    if (status === 'Resolved' && remove && l) updateListing(l.id, { status: 'removed', reason: note });
    log({ action: `Report ${status}`, target: 'Report', targetId: report.id, note, before: `Status: ${report.status}`, after: `Status: ${status}${status === 'Resolved' && remove ? ', listing removed' : ''}` });
    toast(`Report ${status.toLowerCase()}`);
    onClose();
  };
  return (
    <Drawer
      eyebrow={report.id}
      title={l?.title ?? report.listingId}
      onClose={onClose}
      footer={open && (
        <div className="row end wrap">
          {report.status === 'Pending' && <Button variant="ghost" onClick={() => { updateItem('reports', report.id, { status: 'Under Review' }); toast('Marked as under review'); onClose(); }}>Mark under review</Button>}
          <Button variant="danger" onClick={() => setDialog('dismiss')}>Dismiss Report</Button>
          <Button onClick={() => setDialog('resolve')}>Resolve Report</Button>
        </div>
      )}
    >
      <Section title="Overview">
        <Details items={[['Reported by', report.by], ['Reason', report.reason], ['Listing', report.listingId], ['Status', <Status key="s" value={report.status} />]]} />
      </Section>
      <Section title="Report description">
        <p className="small muted">{report.detail}</p>
        {report.note && <p className="small"><strong>Review note:</strong> {report.note}</p>}
        <Link to={`/property/${report.listingId}`} className="link">Open the listing</Link>
      </Section>
      <p className={cx('notice', related > 0 && 'notice-amber')}><Flag size={15} /><span><strong>{related} related report{related === 1 ? '' : 's'}</strong> on this listing.</span></p>
      {open && <label className="check"><input type="checkbox" checked={remove} onChange={(e) => setRemove(e.target.checked)} /> Remove the listing when resolving</label>}
      {dialog === 'resolve' && <Confirm title="Resolve report?" text={remove ? 'The listing will be removed from the map. This is recorded in the audit log.' : NOTICE} reasonLabel="Resolution note" confirmLabel="Confirm resolve" onClose={() => setDialog(null)} onConfirm={(r) => close('Resolved', r)} />}
      {dialog === 'dismiss' && <Confirm danger title="Dismiss report?" text={NOTICE} reasonLabel="Reason" confirmLabel="Confirm dismiss" onClose={() => setDialog(null)} onConfirm={(r) => close('Dismissed', r)} />}
    </Drawer>
  );
}

export function Reports() {
  const { reports, listingById } = useStore();
  const [open, setOpen] = useState(null);
  const by = (s) => (r) => r.status === s;
  return (
    <>
      <PageHead title="User Reports" text="Review reports submitted by users and take appropriate moderation actions." />
      <Queue
        rows={reports}
        searchText={(r) => `${r.id} ${r.by} ${r.reason} ${listingById(r.listingId)?.title ?? ''}`}
        onOpen={setOpen}
        tabs={[
          { id: 'all', label: 'All', stat: 'Total reports' },
          { id: 'pending', label: 'Pending', stat: 'Pending', match: by('Pending') },
          { id: 'review', label: 'Under Review', stat: 'Under review', match: by('Under Review') },
          { id: 'resolved', label: 'Resolved', stat: 'Resolved', match: by('Resolved') },
          { id: 'dismissed', label: 'Dismissed', match: by('Dismissed') },
        ]}
        columns={[
          ['Report ID', (r) => <strong>{r.id}</strong>],
          ['Property', (r) => listingById(r.listingId)?.title ?? r.listingId],
          ['Reported by', (r) => r.by],
          ['Reason', (r) => r.reason],
          ['Status', (r) => <Status value={r.status} />],
        ]}
      />
      {open && <ReportDrawer report={open} onClose={() => setOpen(null)} />}
    </>
  );
}
