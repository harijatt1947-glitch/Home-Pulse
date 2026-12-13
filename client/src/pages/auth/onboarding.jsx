import { useState } from 'react';
import { Navigate, useNavigate, useParams, Link } from 'react-router-dom';
import { Upload, User, Check, TriangleAlert } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { CITIES } from '../../data/locations.js';
import { nowStamp } from '../../lib/format.js';
import { Button, Eyebrow, Field, Logo, cx } from '../../components/ui.jsx';

// Files stay in the browser: only the chosen name is shown.
function FileBox({ label }) {
  const [name, setName] = useState('');
  return (
    <label className={cx('dropzone', name && 'filled')}>
      {name ? <Check size={20} /> : <Upload size={20} />}
      <strong>{label}</strong>
      <small>{name || 'PDF, JPG or PNG · Max 10 MB'}</small>
      <span className="link">{name ? 'Change file' : 'Choose file'}</span>
      <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setName(e.target.files[0]?.name ?? '')} />
    </label>
  );
}

export function Onboarding() {
  const navigate = useNavigate();
  const { signup, patch } = useStore();
  const [step, setStep] = useState(1);
  const [data, setData] = useState({ cnic: '', agency: '', licence: '', city: 'Lahore', address: '' });
  const [consent, setConsent] = useState(false);
  const set = (k) => (e) => setData({ ...data, [k]: e.target.value });
  const next = (e) => {
    e.preventDefault();
    if (step < 3) return setStep(step + 1);
    if (signup && signup.type !== 'Buyer') submitForReview();
    return navigate('/onboarding/pending');
  };
  // Puts the application in the admin's verification queue and user list.
  const submitForReview = () =>
    patch((s) => {
      const old = s.applications.find((a) => a.email === signup.email);
      const application = {
        id: old?.id ?? `AG-${1039 + s.applications.length}`,
        name: signup.name, type: signup.type, email: signup.email, cnic: data.cnic,
        date: nowStamp(), status: 'Pending', resubmitted: Boolean(old),
      };
      const user = s.users.find((u) => u.email === signup.email);
      return {
        applications: [application, ...s.applications.filter((a) => a !== old)],
        users: user
          ? s.users.map((u) => (u === user ? { ...u, verification: 'Pending' } : u))
          : [{ id: `u${Date.now()}`, name: signup.name, email: signup.email, type: signup.type, verification: 'Pending', status: 'Active' }, ...s.users],
      };
    });

  return (
    <div className="center-page">
      <header className="slim-header"><Logo /><Link to="/" className="link">Save and exit</Link></header>
      <div className="container narrow">
        <p className="eyebrow">Step {step} of 3</p>
        <div className="progress">{[1, 2, 3].map((n) => <i key={n} className={n <= step ? 'on' : ''} />)}</div>
        <form className="card card-pad stack" onSubmit={next}>
          {step === 1 && (
            <>
              <div>
                <Eyebrow>Identity</Eyebrow>
                <h2>Confirm your identity</h2>
                <p className="muted">Provide your CNIC number and clear images of both sides. This is a demo: please do not use a real CNIC.</p>
              </div>
              <Field label="CNIC number"><input className="input" required value={data.cnic} onChange={set('cnic')} placeholder="00000-0000000-0" /></Field>
              <div className="grid grid-2">
                <FileBox label="CNIC front" />
                <FileBox label="CNIC back" />
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div>
                <Eyebrow>Professional details</Eyebrow>
                <h2>Tell us about your work</h2>
                <p className="muted">These details support the platform review. They are not published automatically.</p>
              </div>
              <Field label="Agency name"><input className="input" value={data.agency} onChange={set('agency')} placeholder="Agency or business name" /></Field>
              <div className="grid grid-2">
                <Field label="Licence number"><input className="input" value={data.licence} onChange={set('licence')} placeholder="Licence number" /></Field>
                <Field label="City">
                  <select className="input" value={data.city} onChange={set('city')}>{CITIES.map((c) => <option key={c.id}>{c.name}</option>)}</select>
                </Field>
              </div>
              <Field label="Office address"><input className="input" value={data.address} onChange={set('address')} placeholder="Full office address" /></Field>
              <FileBox label="Licence document" />
              <p className="small muted">Individual owners can leave this step empty.</p>
            </>
          )}
          {step === 3 && (
            <>
              <div>
                <Eyebrow>Review &amp; submit</Eyebrow>
                <h2>Review your information</h2>
                <p className="muted">Make sure every document is clear and every detail is accurate.</p>
              </div>
              <div className="review-row"><span><small>Identity</small><strong>CNIC ending in {data.cnic.slice(-4) || '—'}</strong></span><button type="button" className="link" onClick={() => setStep(1)}>Edit</button></div>
              <div className="review-row"><span><small>Professional</small><strong>{data.agency || 'Individual owner'} · {data.city}</strong></span><button type="button" className="link" onClick={() => setStep(2)}>Edit</button></div>
              <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I confirm this information is accurate and consent to verification.</label>
            </>
          )}
          <div className="row between">
            <Button variant="outline" onClick={() => (step === 1 ? navigate('/register/agent') : setStep(step - 1))}>Back</Button>
            <button type="submit" className="btn btn-primary" disabled={step === 3 && !consent}>{step === 3 ? 'Submit for verification' : 'Continue'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function VerificationResult() {
  const { result } = useParams();
  const { setRole, signup, applications } = useStore();
  const navigate = useNavigate();
  if (!['pending', 'approved', 'rejected'].includes(result)) return <Navigate to="/onboarding" replace />;
  // Follow the administrator's decision once one has been made.
  const decision = applications.find((a) => a.email === signup?.email)?.status;
  if (result === 'pending' && decision === 'Verified') return <Navigate to="/onboarding/approved" replace />;
  if (result === 'pending' && decision === 'Rejected') return <Navigate to="/onboarding/rejected" replace />;
  const content = {
    pending: [User, 'Verification pending', 'Your verification is under review.', 'We’ll notify you when a decision is ready. The Agent Dashboard remains locked until approval.'],
    approved: [Check, 'Verification approved', 'Welcome to your Agent Dashboard.', 'Your account is approved. You can now publish and manage property listings.'],
    rejected: [TriangleAlert, 'Verification not approved', 'We could not verify your documents.', 'Reviewer note: the CNIC back image is not readable. Upload a clearer copy and submit again.'],
  };
  const [Icon, eyebrow, title, text] = content[result];
  const dashboard = () => {
    setRole('agent');
    navigate('/agent');
  };
  return (
    <div className="center-page middle">
      <div className="container narrow center">
        <div className="center-logo"><Logo /></div>
        <span className={cx('dialog-icon', result === 'rejected' && 'danger')}><Icon size={22} /></span>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h2">{title}</h1>
        <p className="muted">{text}</p>
        {result === 'pending' && <div className="timeline-h"><span className="done">Submitted</span><span className="done">Under review</span><span>Decision</span></div>}
        <div className="row center-row wrap">
          {result === 'approved' && <Button onClick={dashboard}>Go to Dashboard</Button>}
          {result === 'rejected' && <Button to="/onboarding">Resubmit documents</Button>}
          {result === 'pending' && <Button variant="outline" onClick={() => { setRole('guest'); navigate('/'); }}>Logout</Button>}
          <Button to="/explore" variant="outline">Explore Properties</Button>
        </div>
        {result === 'pending' && (
          <p className="small muted">Demo: preview the <Link to="/onboarding/approved" className="link">approved</Link> or <Link to="/onboarding/rejected" className="link">rejected</Link> outcome.</p>
        )}
      </div>
    </div>
  );
}
