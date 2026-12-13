import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Map, SlidersHorizontal, Bell, Check } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { DEMO_USERS } from '../../data/seed.js';
import { AuthLayout } from '../../components/AuthLayout.jsx';
import { Button, Eyebrow, Field, Logo, PasswordInput, Strength, passwordScore } from '../../components/ui.jsx';

export function GetStarted() {
  const options = [
    [User, 'Buyer / Visitor', 'Discover properties, explore locations, save favourites, and contact agents and owners.', 'Create Buyer Account', '/register', 'outline'],
    [Map, 'Agent / Owner', 'Publish listings, manage properties, respond to inquiries, and track performance.', 'Create Agent Account', '/register/agent', 'primary'],
    [SlidersHorizontal, 'Administrator', 'Manage users, reviews, verification, and platform activity. Accounts are created by the platform team.', 'Administrator Login', '/admin/login', 'outline'],
  ];
  return (
    <div className="center-page">
      <div className="center-logo"><Logo /></div>
      <div className="container narrow-lg center">
        <Eyebrow>Get started</Eyebrow>
        <h1 className="h2">How would you like to use HomePulse?</h1>
        <p className="muted">Choose your account type to get started.</p>
        <div className="grid grid-3 left">
          {options.map(([Icon, title, text, cta, to, variant]) => (
            <div key={title} className="card card-pad role-card">
              <span className="stat-icon"><Icon size={18} /></span>
              <h3>{title}</h3>
              <p className="muted small">{text}</p>
              <Button to={to} variant={variant} block>{cta}</Button>
            </div>
          ))}
        </div>
        <p>Already have an account? <Link to="/login" className="link">Login</Link></p>
      </div>
    </div>
  );
}

// Shared by buyer and agent sign-up.
export function AccountForm({ agent }) {
  const navigate = useNavigate();
  const { patch } = useStore();
  const [name, setName] = useState('');
  const [type, setType] = useState('Owner');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (passwordScore(password) < 2) return setError('Use at least 8 characters including letters and numbers.');
    if (password !== confirm) return setError('The two passwords do not match.');
    patch(() => ({ signup: { name: name.trim(), email: email.trim(), type: agent ? type : 'Buyer' } }));
    navigate(`/verify-email?role=${agent ? 'agent' : 'buyer'}&email=${encodeURIComponent(email)}`);
    return undefined;
  };
  return (
    <form className="stack" onSubmit={submit}>
      <Field label="Full name"><input className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" /></Field>
      <div className={agent ? 'grid grid-2' : 'stack'}>
        <Field label="Mobile number"><input className="input" required placeholder="+92 300 0000000" /></Field>
        <Field label="Email address"><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
      </div>
      {agent && (
        <Field label="Account type">
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="Owner">Individual Owner</option>
            <option value="Agent">Real Estate Agent</option>
          </select>
        </Field>
      )}
      <Field label="Password" hint="Minimum 8 characters including letters and numbers.">
        <PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
      </Field>
      <Field label="Confirm password"><PasswordInput required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat your password" /></Field>
      <Strength value={password} />
      <label className="check"><input type="checkbox" required /> I agree to the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.</label>
      {error && <p className="notice notice-red" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary btn-block">Create Account</button>
      <p className="center small">Already have an account? <Link to="/login" className="link">Login</Link></p>
    </form>
  );
}

export function Register() {
  return (
    <AuthLayout eyebrow="Create your account" title="Create Account" text="Save properties, create alerts and contact verified agents.">
      <AccountForm />
    </AuthLayout>
  );
}

export function AgentRegister() {
  return (
    <AuthLayout
      eyebrow="Agent / Owner"
      title="Create Your Agent Account"
      text="Set up your account, verify your email, then complete identity or professional verification."
      back={['/get-started', 'Back to account types']}
      aside={{ eyebrow: 'Grow with location', title: 'Put every property in the right context.', text: 'Publish clear listings, respond to buyer interest and understand performance from one workspace.' }}
    >
      <AccountForm agent />
    </AuthLayout>
  );
}

export function VerifyEmail() {
  const [params] = useSearchParams();
  const [wait, setWait] = useState(42);
  const email = params.get('email') || 'you@example.com';
  const masked = email.replace(/^(.)[^@]*/, '$1•••••');
  useEffect(() => {
    if (!wait) return undefined;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  return (
    <AuthLayout eyebrow="Check your email" title="Verify your email address" text={`We sent a verification link to ${masked}.`}>
      <div className="stack center">
        <span className="dialog-icon"><Bell size={20} /></span>
        <Button to={`/email-verified?role=${params.get('role') || 'buyer'}`} block>Open verification link</Button>
        {wait > 0
          ? <p className="muted">Resend in 00:{String(wait).padStart(2, '0')}</p>
          : <button type="button" className="link" onClick={() => setWait(42)}>Resend email</button>}
        <Link to={params.get('role') === 'agent' ? '/register/agent' : '/register'} className="link link-muted">Change email address</Link>
      </div>
    </AuthLayout>
  );
}

export function EmailVerified() {
  const [params] = useSearchParams();
  const agent = params.get('role') === 'agent';
  const { setRole, signup, patch } = useStore();
  const navigate = useNavigate();
  const go = () => {
    if (agent) return navigate('/onboarding');
    if (signup?.type === 'Buyer') {
      // The new account shows up in the admin's user list.
      patch((s) => (s.users.some((u) => u.email === signup.email)
        ? { signup: null }
        : { signup: null, users: [{ id: `u${Date.now()}`, name: signup.name, email: signup.email, type: 'Buyer', verification: '—', status: 'Active' }, ...s.users] }));
    }
    setRole('buyer');
    navigate('/buyer');
    return undefined;
  };
  return (
    <AuthLayout eyebrow="Email verified" title={agent ? 'Now verify your identity' : 'You’re ready to explore'} text="Your email has been verified successfully.">
      <div className="stack center">
        <span className="dialog-icon"><Check size={20} /></span>
        <Button block onClick={go}>{agent ? 'Continue to verification' : 'Continue to dashboard'}</Button>
      </div>
    </AuthLayout>
  );
}

export function Login() {
  const navigate = useNavigate();
  const { setRole, isBlocked } = useStore();
  const { state } = useLocation();
  const [email, setEmail] = useState(DEMO_USERS[state?.role === 'agent' ? 'agent' : 'buyer'].email);
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const role = email.toLowerCase().startsWith('ahmed') ? 'agent' : 'buyer';
    if (isBlocked(role)) return setError('This account is not active. Contact support for the next step.');
    setRole(role);
    // Return to the page that asked for the login, if this account may open it.
    navigate(state?.from?.startsWith(`/${role}`) ? state.from : `/${role}`);
    return undefined;
  };
  return (
    <AuthLayout eyebrow="Welcome back" title="Welcome Back" text="Sign in to manage your searches and properties on HomePulse.">
      <div className="demo-accounts">
        <small>Demo accounts</small>
        {['buyer', 'agent'].map((r) => (
          <button key={r} type="button" className={email === DEMO_USERS[r].email ? 'on' : ''} onClick={() => { setEmail(DEMO_USERS[r].email); setPassword('demo1234'); setError(''); }}>
            {r === 'buyer' ? 'Buyer' : 'Agent'} · {DEMO_USERS[r].name}
          </button>
        ))}
      </div>
      <form className="stack" onSubmit={submit}>
        <Field label="Email address"><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password"><PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <div className="row between">
          <label className="check"><input type="checkbox" /> Remember me</label>
          <Link to="/forgot-password" className="link">Forgot password?</Link>
        </div>
        {error && <p className="notice notice-red" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">Login</button>
        <p className="center small">New to HomePulse? <Link to="/get-started" className="link">Get Started</Link></p>
        <p className="notice"><span><strong>Security states:</strong> locked accounts show a 15-minute countdown. Suspended, rate-limited and unverified accounts receive a clear, private notice with the next step.</span></p>
      </form>
    </AuthLayout>
  );
}

export function ForgotPassword() {
  const [sent, setSent] = useState(false);
  return (
    <AuthLayout eyebrow="Account recovery" title={sent ? 'Check your inbox' : 'Forgot your password?'} text={sent ? 'If an account exists for that email, reset instructions are on their way. The link works for 30 minutes.' : 'Enter your email and we’ll send reset instructions if an account exists.'} back={['/login', 'Back to login']}>
      {sent ? (
        <Button to="/reset-password" block>Open reset link</Button>
      ) : (
        <form className="stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <Field label="Email address"><input className="input" type="email" required placeholder="you@example.com" /></Field>
          <button type="submit" className="btn btn-primary btn-block">Send reset link</button>
        </form>
      )}
    </AuthLayout>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const { toast } = useStore();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const ok = passwordScore(password) >= 2 && password === confirm;
  const submit = (e) => {
    e.preventDefault();
    toast('Password updated. Please log in again.');
    navigate('/login');
  };
  return (
    <AuthLayout eyebrow="Account recovery" title="Set a new password" text="Use at least 8 characters including letters and numbers." back={['/login', 'Back to login']}>
      <form className="stack" onSubmit={submit}>
        <Field label="New password"><PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <Field label="Confirm new password" hint={confirm && password !== confirm ? 'The passwords do not match yet.' : undefined}>
          <PasswordInput required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <Strength value={password} />
        <button type="submit" className="btn btn-primary btn-block" disabled={!ok}>Save password</button>
      </form>
    </AuthLayout>
  );
}
