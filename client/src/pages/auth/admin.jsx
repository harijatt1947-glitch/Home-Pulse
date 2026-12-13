import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Check, KeyRound } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { DEMO_USERS } from '../../data/seed.js';
import { AdminAuthLayout } from '../../components/AuthLayout.jsx';
import { Button, Field, PasswordInput, Strength, passwordScore } from '../../components/ui.jsx';

export function AdminLogin() {
  const navigate = useNavigate();
  const { setRole } = useStore();
  const { state } = useLocation();
  const to = state?.from?.startsWith('/admin') ? state.from : '/admin';
  return (
    <AdminAuthLayout>
      <span className="dialog-icon"><Lock size={18} /></span>
      <h1>Administrator Login</h1>
      <p className="muted">Sign in to manage and monitor the HomePulse platform.</p>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); setRole('admin'); navigate(to); }}>
        <Field label="Email address"><input className="input" type="email" required defaultValue={DEMO_USERS.admin.email} /></Field>
        <Field label="Password"><PasswordInput required defaultValue="demo1234" /></Field>
        <div className="row end"><Link to="/admin/forgot" className="link">Forgot Password?</Link></div>
        <button type="submit" className="btn btn-primary btn-block">Sign In</button>
        <p className="center small muted">Authorised personnel only</p>
        <p className="center small">Demo: preview the <Link to="/admin/set-password" className="link">first-time sign in</Link> screen.</p>
      </form>
    </AdminAuthLayout>
  );
}

export function AdminForgot() {
  const navigate = useNavigate();
  return (
    <AdminAuthLayout>
      <span className="dialog-icon"><Lock size={18} /></span>
      <h1>Reset your password</h1>
      <p className="muted">Enter your administrator email. We’ll send instructions if an account exists.</p>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); navigate('/admin/check-inbox'); }}>
        <Field label="Email address"><input className="input" type="email" required placeholder="admin@homepulse.pk" /></Field>
        <button type="submit" className="btn btn-primary btn-block">Send reset instructions</button>
        <p className="center"><Link to="/admin/login" className="link">Back to Administrator Login</Link></p>
      </form>
    </AdminAuthLayout>
  );
}

export function AdminCheckInbox() {
  return (
    <AdminAuthLayout>
      <span className="dialog-icon"><Check size={18} /></span>
      <h1>Check your inbox</h1>
      <p className="muted">If an administrator account exists for that email, password reset instructions are on their way.</p>
      <Button to="/admin/login" block>Return to Login</Button>
    </AdminAuthLayout>
  );
}

export function AdminSetPassword() {
  const navigate = useNavigate();
  const { setRole } = useStore();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const ok = passwordScore(password) >= 2 && password === confirm;
  return (
    <AdminAuthLayout>
      <span className="dialog-icon"><KeyRound size={18} /></span>
      <p className="eyebrow">First-time sign in</p>
      <h1>Set a new password</h1>
      <p className="muted">Your initial password is temporary. Create a secure password before continuing.</p>
      <p className="notice"><span><strong>Password requirements:</strong> at least 8 characters, including letters and numbers.</span></p>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); setRole('admin'); navigate('/admin'); }}>
        <Field label="New password"><PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <Field label="Confirm new password"><PasswordInput required value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
        <Strength value={password} />
        <button type="submit" className="btn btn-primary btn-block" disabled={!ok}>Set Password &amp; Continue</button>
        <p className="center small muted">Other active sessions will be signed out.</p>
      </form>
    </AdminAuthLayout>
  );
}
