import { useState } from 'react';
import { Lock, ShieldCheck, LifeBuoy } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Button, Drawer, Empty, Faq, Field, PasswordInput, Strength, Tabs, Toggle, changePassword } from '../../components/ui.jsx';
import { Details, PageHead, Section } from './shared.jsx';

export function AuditLogs() {
  const { audit } = useStore();
  const [query, setQuery] = useState('');
  const [action, setAction] = useState('');
  const [admin, setAdmin] = useState('');
  const [open, setOpen] = useState(null);
  const unique = (k) => [...new Set(audit.map((a) => a[k]))];
  const rows = audit.filter((a) => (!action || a.action === action) && (!admin || a.admin === admin) && `${a.targetId} ${a.note} ${a.action}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHead title="Audit Logs" text="Review a chronological record of administrator actions across HomePulse.">
        <span className="sample"><Lock size={12} /> Read-only</span>
      </PageHead>
      <section className="card">
        <div className="card-pad toolbar">
          <input className="input input-auto" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search audit records…" aria-label="Search" />
          <select className="input input-auto" value={action} onChange={(e) => setAction(e.target.value)} aria-label="Action"><option value="">All actions</option>{unique('action').map((x) => <option key={x}>{x}</option>)}</select>
          <select className="input input-auto" value={admin} onChange={(e) => setAdmin(e.target.value)} aria-label="Administrator"><option value="">All administrators</option>{unique('admin').map((x) => <option key={x}>{x}</option>)}</select>
        </div>
        {rows.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Admin name</th><th>Action</th><th>Target type</th><th>Target ID</th><th>Description</th><th>Date &amp; time</th><th /></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td>{a.admin}</td><td><strong>{a.action}</strong></td><td>{a.target}</td><td>{a.targetId}</td><td>{a.note}</td><td>{a.time}</td>
                    <td><button type="button" className="link" onClick={() => setOpen(a)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty title="No matching records" />}
      </section>
      {open && (
        <Drawer eyebrow="Audit record" title={open.action} onClose={() => setOpen(null)}>
          <p className="notice"><Lock size={15} /><span>This record is read-only and cannot be modified.</span></p>
          <Section title="Record details">
            <Details items={[['Administrator', open.admin], ['Action', open.action], ['Target type', open.target], ['Target ID', open.targetId], ['Description', open.note], ['Date & time', open.time]]} />
          </Section>
          {open.before && (
            <Section title="Change summary">
              <Details items={[['Before', open.before], ['After', open.after]]} />
            </Section>
          )}
        </Drawer>
      )}
    </>
  );
}

export function Settings() {
  const { toast, patch, prefs: saved } = useStore();
  const [tab, setTab] = useState('Password & Security');
  const [password, setPassword] = useState('');
  const prefs = { 'New verification requests': true, 'Listings awaiting review': true, 'New user reports': true, 'Weekly platform summary': false, ...saved.admin };
  return (
    <div className="narrow-col">
      <PageHead title="Settings" text="Manage your administrator account." />
      <Tabs value={tab} onChange={setTab} tabs={['Password & Security', 'Notifications', 'Active Sessions']} />
      {tab === 'Password & Security' && (
        <form className="card card-pad stack" onSubmit={changePassword(toast)} onReset={() => setPassword('')}>
          <h2>Change password</h2>
          <p className="muted small">Use at least 8 characters with letters and numbers.</p>
          <Field label="Current password"><PasswordInput required /></Field>
          <Field label="New password"><PasswordInput name="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Field label="Confirm new password"><PasswordInput name="confirm" required minLength={8} /></Field>
          <Strength value={password} />
          <div><button type="submit" className="btn btn-primary">Update password</button></div>
        </form>
      )}
      {tab === 'Notifications' && (
        <section className="card card-pad">
          <h2>Email notifications</h2>
          {Object.entries(prefs).map(([k, v]) => <div key={k} className="toggle-row"><strong>{k}</strong><Toggle checked={v} label={k} onChange={(on) => patch((s) => ({ prefs: { ...s.prefs, admin: { ...prefs, [k]: on } } }))} /></div>)}
        </section>
      )}
      {tab === 'Active Sessions' && (
        <section className="card card-pad">
          <h2>Active session</h2>
          <p className="muted small">Sessions currently signed in to your administrator account.</p>
          <p className="notice notice-green"><ShieldCheck size={16} /><span><strong>Current device · this browser</strong><br />Lahore, Pakistan (sample) · Last active now</span></p>
        </section>
      )}
    </div>
  );
}

export function Help() {
  const { toast } = useStore();
  return (
    <>
      <PageHead title="Help & Support" text="Answers for common platform operations." />
      <div className="cols cols-2-1">
        <section className="card card-pad">
          <h2>Administrator guide</h2>
          <Faq items={[
            ['How do I review an agent application?', 'Open Agent Verification, review the supporting information, complete the checklist and use the action panel. Every decision requires confirmation and is recorded in Audit Logs.'],
            ['What happens when I reject a listing?', 'The agent or owner sees your reason and can edit the listing and submit it again.'],
            ['How should user reports be resolved?', 'Check the listing and any related reports, then resolve with a note (optionally removing the listing) or dismiss with a reason.'],
            ['When do configuration changes apply?', 'Clustering and price-band changes apply to the map as soon as they are saved. Validity applies to new and renewed listings.'],
          ]} />
        </section>
        <section className="card card-pad center">
          <span className="dialog-icon"><LifeBuoy size={20} /></span>
          <h3>Need more help?</h3>
          <p className="muted small">Contact the system owner for account access, technical issues or policy guidance.</p>
          <Button block onClick={() => toast('Message sent to the system owner (demo)')}>Contact system owner</Button>
        </section>
      </div>
    </>
  );
}
