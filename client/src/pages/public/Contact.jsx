import { useState } from 'react';
import { Check } from 'lucide-react';
import { Button, Eyebrow, Field } from '../../components/ui.jsx';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <section className="section">
      <div className="container narrow-lg">
        <div className="center">
          <Eyebrow>Contact us</Eyebrow>
          <h1 className="h1">How can we help?</h1>
          <p className="lead">Questions about your search, account or a listing? Send our team a message.</p>
        </div>
        <div className="contact-grid">
          <div className="card card-pad">
            {sent ? (
              <div className="empty">
                <span className="dialog-icon"><Check size={20} /></span>
                <h3>Message sent</h3>
                <p className="muted">This is a demo, so nothing was actually delivered.</p>
                <Button variant="outline" onClick={() => setSent(false)}>Send another</Button>
              </div>
            ) : (
              <form className="stack" onSubmit={submit}>
                <h3>Send a message</h3>
                <div className="grid grid-2">
                  <Field label="Name"><input className="input" required placeholder="Your name" /></Field>
                  <Field label="Email"><input className="input" type="email" required placeholder="you@example.com" /></Field>
                </div>
                <Field label="Subject">
                  <select className="input">
                    <option>General question</option>
                    <option>Account help</option>
                    <option>A listing</option>
                    <option>Agent verification</option>
                  </select>
                </Field>
                <Field label="Message"><textarea className="input" rows={5} required placeholder="How can we help?" /></Field>
                <div><button type="submit" className="btn btn-primary">Send message</button></div>
              </form>
            )}
          </div>
          <aside className="card card-pad card-dark">
            <h3>Contact email</h3>
            <p>hello@homepulse.pk</p>
            <h3>Expected response time</h3>
            <p>Usually within two business days. Please do not send CNIC or sensitive documents by email.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
