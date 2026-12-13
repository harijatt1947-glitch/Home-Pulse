import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Eye, EyeOff, Plus, Minus, TriangleAlert, Check, Inbox } from 'lucide-react';
import { useStore } from '../store.jsx';

export const cx = (...c) => c.filter(Boolean).join(' ');

export function Button({ to, variant = 'primary', size, block, className, children, ...rest }) {
  const cls = cx('btn', `btn-${variant}`, size && `btn-${size}`, block && 'btn-block', className);
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  return <button type="button" className={cls} {...rest}>{children}</button>;
}

export function Logo({ light, admin, to = '/' }) {
  return (
    <Link to={to} className={cx('logo', light && 'logo-light')}>
      <span className="logo-mark">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.900 12 21 12 21z" />
          <path d="M9 10l3-2.5L15 10v3H9z" />
        </svg>
      </span>
      <span>
        <span className="logo-text">Home<em>Pulse</em></span>
        {admin && <small>{admin}</small>}
      </span>
    </Link>
  );
}

export const Eyebrow = ({ children }) => <p className="eyebrow">{children}</p>;

export function Field({ label, hint, children, className }) {
  return (
    <label className={cx('field', className)}>
      {label && <span className="field-label">{label}</span>}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <span className="input-wrap">
      <input className="input" type={show ? 'text' : 'password'} {...props} />
      <button type="button" className="input-action" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </span>
  );
}

export const passwordScore = (p) =>
  [p.length >= 8, /[a-zA-Z]/.test(p) && /\d/.test(p), p.length >= 12, /[^a-zA-Z0-9]/.test(p)].filter(Boolean).length;

// Shared by the change-password forms. Fields are named "password" and, optionally, "confirm".
export const changePassword = (toast) => (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  const password = data.get('password');
  if (passwordScore(password) < 2) return toast('Use at least 8 characters including letters and numbers.');
  if (data.has('confirm') && data.get('confirm') !== password) return toast('The two new passwords do not match.');
  form.reset();
  return toast('Password updated');
};

export function Strength({ value }) {
  const score = passwordScore(value);
  return (
    <div className="strength">
      <div>{[0, 1, 2, 3].map((i) => <i key={i} className={i < score ? 'on' : ''} />)}</div>
      <span>Password strength{value ? `: ${['Too short', 'Weak', 'Good', 'Strong', 'Strong'][score]}` : ''}</span>
    </div>
  );
}

const TONES = {
  active: 'green', Active: 'green', Verified: 'green', Resolved: 'green', Responded: 'green', Replied: 'green',
  pending: 'amber', Pending: 'amber', 'Pending Review': 'amber', Suspended: 'amber', New: 'green', Contacted: 'blue',
  'Under Review': 'blue', rejected: 'red', Rejected: 'red', Blocked: 'red', removed: 'red',
};
const LABELS = { active: 'Active', pending: 'Pending Review', draft: 'Draft', rejected: 'Rejected', expired: 'Expired', sold: 'Sold', rented: 'Rented', removed: 'Removed' };

export const Status = ({ value }) => <span className={cx('badge', `badge-${TONES[value] || 'gray'}`)}>{LABELS[value] || value}</span>;

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => {
        const id = typeof t === 'string' ? t : t.id;
        const label = typeof t === 'string' ? t : t.label;
        return (
          <button key={id} type="button" role="tab" aria-selected={value === id} className={cx('tab', value === id && 'on')} onClick={() => onChange(id)}>
            {label}
            {t.count != null && <span className="tab-count">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented({ options, value, onChange, className }) {
  return (
    <div className={cx('segmented', className)}>
      {options.map(([id, label]) => (
        <button key={id} type="button" className={value === id ? 'on' : ''} aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={cx('toggle', checked && 'on')} onClick={() => onChange(!checked)}>
      <i />
    </button>
  );
}

const useDismiss = (onClose) => {
  const latest = useRef(onClose);
  latest.current = onClose;
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && latest.current();
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', key);
      document.body.style.overflow = '';
    };
  }, []);
};

export function Modal({ title, onClose, children, wide }) {
  useDismiss(onClose);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx('modal', wide && 'modal-wide')} role="dialog" aria-modal="true" aria-label={title}>
        <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        {title && <h3>{title}</h3>}
        {children}
      </div>
    </div>
  );
}

export function Drawer({ eyebrow, title, onClose, children, footer }) {
  useDismiss(onClose);
  return (
    <div className="overlay overlay-right" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h3>{title}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <div className="drawer-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </aside>
    </div>
  );
}

// Confirmation dialog; pass `reasonLabel` to require a written note.
export function Confirm({ title, text, reasonLabel, danger, confirmLabel, onConfirm, onClose }) {
  const [reason, setReason] = useState('');
  return (
    <Modal onClose={onClose}>
      <span className={cx('dialog-icon', danger && 'danger')}>{danger ? <TriangleAlert size={18} /> : <Check size={18} />}</span>
      <h3>{title}</h3>
      <p className="muted">{text}</p>
      {reasonLabel && (
        <Field label={`${reasonLabel} *`}>
          <textarea className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Add a clear note for this action..." autoFocus />
        </Field>
      )}
      <div className="row end">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant={danger ? 'danger-solid' : 'primary'} disabled={Boolean(reasonLabel) && !reason.trim()} onClick={() => onConfirm(reason.trim())}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function Stat({ label, value, note, icon: Icon, to, selected, onClick }) {
  const body = (
    <>
      <span className="stat-top">
        <span>{label}</span>
        {Icon && <span className="stat-icon"><Icon size={16} /></span>}
      </span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </>
  );
  if (to) return <Link to={to} className="stat card">{body}</Link>;
  if (onClick) return <button type="button" className={cx('stat card', selected && 'selected')} onClick={onClick}>{body}</button>;
  return <div className="stat card">{body}</div>;
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const start = Math.max(1, Math.min(page - 1, pages - 2));
  const nums = [start, start + 1, start + 2].filter((n) => n <= pages);
  return (
    <div className="pagination">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</button>
      {nums.map((n) => <button key={n} type="button" className={n === page ? 'on' : ''} onClick={() => onChange(n)}>{n}</button>)}
      <button type="button" disabled={page === pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}

export function Empty({ title, text, children }) {
  return (
    <div className="empty">
      <span className="dialog-icon"><Inbox size={20} /></span>
      <h3>{title}</h3>
      {text && <p className="muted">{text}</p>}
      {children}
    </div>
  );
}

export function Faq({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map(([q, a], i) => (
        <div key={q} className={cx('faq-item', open === i && 'open')}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            {q}
            {open === i ? <Minus size={16} /> : <Plus size={16} />}
          </button>
          {open === i && <p>{a}</p>}
        </div>
      ))}
    </div>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="toast"><Check size={16} />{t.message}</div>)}
    </div>
  );
}
