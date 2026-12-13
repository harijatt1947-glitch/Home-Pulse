import { Eyebrow } from '../../components/ui.jsx';

// Placeholder wording for the demo. The project owner must supply the real policy text.
const PAGES = {
  privacy: ['Privacy Policy', [
    ['What we collect', 'Account details, saved properties and searches, inquiries you send and, for agents and owners, verification documents.'],
    ['How it is used', 'To run your account, show your listings, pass inquiries to the right person and send the alerts you ask for.'],
    ['Verification documents', 'Stored privately and visible only to the administrator and the person who uploaded them.'],
    ['Your choices', 'You can edit your details, turn alerts off or close your account at any time.'],
  ]],
  terms: ['Terms & Conditions', [
    ['Using HomePulse', 'Browsing is open to everyone. Saving, inquiring and publishing require an account.'],
    ['Listings', 'Agents and owners are responsible for accurate information. Listings are reviewed and can be removed.'],
    ['Transactions', 'HomePulse is not a party to any sale or rental. Verify ownership documents before making payments.'],
    ['Accounts', 'Accounts that publish false or misleading content can be suspended or blocked.'],
  ]],
};

export default function Legal({ kind }) {
  const [title, sections] = PAGES[kind];
  return (
    <section className="section">
      <div className="container narrow">
        <Eyebrow>Draft for review</Eyebrow>
        <h1 className="h2">{title}</h1>
        <p className="notice notice-amber">Placeholder text for the demo. Replace it with the approved policy before launch.</p>
        {sections.map(([h, p]) => (
          <div key={h}>
            <h3>{h}</h3>
            <p className="muted">{p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
