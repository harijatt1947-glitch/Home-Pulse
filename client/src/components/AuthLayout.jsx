import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Eyebrow, Logo } from './ui.jsx';
import MapArt from './MapArt.jsx';

export function AuthLayout({ eyebrow, title, text, back = ['/', 'Back to HomePulse'], aside, children }) {
  const side = aside ?? {
    eyebrow: 'Map-first discovery',
    title: 'Every property search starts with a place.',
    text: 'Understand neighbourhoods, prices and possibilities—then find the property that fits.',
  };
  return (
    <div className="auth">
      <div className="auth-form">
        <div>
          <Link to={back[0]} className="back"><ArrowLeft size={14} /> {back[1]}</Link>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1>{title}</h1>
          {text && <p className="muted">{text}</p>}
          {children}
          <p className="demo-note">Demo preview: nothing you type is sent or stored on a server.</p>
        </div>
      </div>
      <div className="auth-side">
        <Logo light />
        <div>
          <Eyebrow>{side.eyebrow}</Eyebrow>
          <h2>{side.title}</h2>
          <p>{side.text}</p>
          <MapArt />
        </div>
        <small>© HomePulse · Pakistan</small>
      </div>
    </div>
  );
}

export function AdminAuthLayout({ children }) {
  return (
    <div className="auth auth-admin">
      <div className="auth-side">
        <Logo light admin="Admin panel" />
        <div>
          <Eyebrow>Secure administration</Eyebrow>
          <h2>Control, clarity and trust across every operation.</h2>
          <p>A dedicated workspace for reviewing platform activity and protecting the HomePulse community.</p>
        </div>
        <small>HomePulse Platform Operations</small>
      </div>
      <div className="auth-form">
        <div>
          {children}
          <p className="demo-note">Demo preview: nothing you type is sent or stored on a server.</p>
        </div>
      </div>
    </div>
  );
}
