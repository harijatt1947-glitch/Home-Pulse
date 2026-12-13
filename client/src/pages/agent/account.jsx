import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { CITIES } from '../../data/locations.js';
import { AGENTS } from '../../data/listings.js';
import { initials } from '../../lib/format.js';
import { Button, Confirm, Faq, Field, PasswordInput, Toggle, changePassword } from '../../components/ui.jsx';

const useSave = () => {
  const { toast } = useStore();
  return (message) => (e) => {
    e.preventDefault();
    toast(message);
  };
};

export function Profile() {
  const { account, patch, toast } = useStore();
  const user = {
    agency: AGENTS.ahmed.agency, accountType: 'Real Estate Agent', licence: 'LHR-RE-2026-0183', city: 'Lahore', address: 'DHA Phase 6, Lahore',
    ...account('agent'),
  };
  const save = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    patch((s) => ({ profiles: { ...s.profiles, agent: { ...data, name: data.name.trim() || user.name } } }));
    toast('Profile saved');
  };
  return (
    <div className="narrow-col">
      <div className="row">
        <span className="avatar avatar-lg">{initials(user.name)}</span>
        <div><strong>{user.name}</strong><small className="muted block">{user.accountType} · Verified account</small></div>
      </div>
      <form className="card card-pad stack" onSubmit={save}>
        <h2>Personal information</h2>
        <div className="grid grid-2">
          <Field label="Full name"><input className="input" name="name" required defaultValue={user.name} /></Field>
          <Field label="Phone number"><input className="input" name="phone" defaultValue={user.phone} /></Field>
        </div>
        <Field label="Email address" hint="Change your email from Settings."><input className="input" type="email" readOnly value={user.email} /></Field>
        <h2>Agency details</h2>
        <div className="grid grid-2">
          <Field label="Agency name"><input className="input" name="agency" defaultValue={user.agency} /></Field>
          <Field label="Account type"><select className="input" name="accountType" defaultValue={user.accountType}><option>Real Estate Agent</option><option>Individual Owner</option></select></Field>
          <Field label="Licence number"><input className="input" name="licence" defaultValue={user.licence} /></Field>
          <Field label="City"><select className="input" name="city" defaultValue={user.city}>{CITIES.map((c) => <option key={c.id}>{c.name}</option>)}</select></Field>
        </div>
        <Field label="Office address"><input className="input" name="address" defaultValue={user.address} /></Field>
        <div><button type="submit" className="btn btn-primary">Save Changes</button></div>
      </form>
    </div>
  );
}

export function VerificationStatus() {
  return (
    <>
      <div className="status-banner">
        <span><Check size={22} /></span>
        <div><small>Overall status</small><h2>Verified</h2><p>Your identity and professional information have been reviewed.</p></div>
        <em>Verified Agent badge shown to buyers</em>
      </div>
      <div className="cols cols-2-1">
        <section className="card card-pad">
          <h2>Verification checklist</h2>
          {['Email address', 'CNIC front', 'CNIC back', 'Professional licence', 'Office details'].map((item) => (
            <div key={item} className="check-row"><span><Check size={15} /> {item}</span><em>Verified</em></div>
          ))}
        </section>
        <section className="card card-pad">
          <h2>Status timeline</h2>
          <ul className="timeline">
            <li><strong>Verified</strong><small>20 May 2026</small></li>
            <li><strong>Under review</strong><small>19 May 2026</small></li>
            <li><strong>Submitted</strong><small>18 May 2026</small></li>
          </ul>
        </section>
      </div>
    </>
  );
}

export function Settings() {
  const save = useSave();
  const { setRole, reset, toast, patch, prefs: saved } = useStore();
  const navigate = useNavigate();
  const prefs = { 'New inquiries': true, 'Listing decisions': true, 'Expiry reminders': true, 'Verification updates': true, ...saved.agent };
  const [close, setClose] = useState(false);
  return (
    <div className="narrow-col">
      <form className="card card-pad stack" onSubmit={changePassword(toast)}>
        <h2>Change password</h2>
        <p className="muted small">Use at least eight characters including letters and numbers.</p>
        <Field label="Current password"><PasswordInput required /></Field>
        <div className="grid grid-2">
          <Field label="New password"><PasswordInput name="password" required minLength={8} /></Field>
          <Field label="Confirm password"><PasswordInput name="confirm" required minLength={8} /></Field>
        </div>
        <div><button type="submit" className="btn btn-primary">Update password</button></div>
      </form>
      <form className="card card-pad stack" onSubmit={save('Verification link sent to the new address')}>
        <h2>Email address</h2>
        <p className="muted small">Changing email signs you out and requires verification of the new address.</p>
        <Field label="New email"><input className="input" type="email" required placeholder="new@example.com" /></Field>
        <div><button type="submit" className="btn btn-outline">Change email</button></div>
      </form>
      <section className="card card-pad">
        <h2>Notification preferences</h2>
        {Object.entries(prefs).map(([k, v]) => (
          <div key={k} className="toggle-row"><strong>{k}</strong><Toggle checked={v} label={k} onChange={(on) => patch((s) => ({ prefs: { ...s.prefs, agent: { ...prefs, [k]: on } } }))} /></div>
        ))}
      </section>
      <section className="card card-pad">
        <h2>Close account</h2>
        <p className="muted small">Active listings will be withdrawn and personal account data will be removed.</p>
        <Button variant="danger" onClick={() => setClose(true)}>Close my account</Button>
      </section>
      {close && (
        <Confirm danger title="Close your account?" text="In this demo, closing the account resets all sample data." confirmLabel="Close account" onClose={() => setClose(false)}
          onConfirm={() => { reset(); setRole('guest'); navigate('/'); }} />
      )}
    </div>
  );
}

export function Help() {
  const save = useSave();
  return (
    <div className="cols cols-2">
      <section className="card card-pad">
        <p className="eyebrow">Frequently asked</p>
        <h2>Answers for agents and owners</h2>
        <Faq items={[
          ['How does publishing work?', 'Submit a complete listing for review. Its status changes to Active after approval.'],
          ['What is required for verification?', 'Individual owners provide identity documents; agents and agencies also provide professional details.'],
          ['When do listings expire?', 'Listings are valid for 60 days, with a reminder seven days before expiry.'],
          ['What photo formats can I upload?', 'JPG or PNG images up to 10 MB each, with a maximum of ten photos.'],
        ]} />
      </section>
      <form className="card card-pad stack" onSubmit={save('Message sent to support (demo)')}>
        <h2>Contact support</h2>
        <p className="muted">Send a question or report a problem with your workspace.</p>
        <Field label="Subject"><select className="input"><option>Publishing</option><option>Verification</option><option>Account</option><option>Something else</option></select></Field>
        <Field label="Message"><textarea className="input" rows={5} required placeholder="How can we help?" /></Field>
        <div><button type="submit" className="btn btn-primary">Send to Support</button></div>
      </form>
    </div>
  );
}
