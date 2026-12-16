import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Ruler, Layers, Car, Sofa, Share2, Phone, MessageCircle, Send, ShieldCheck, BadgeCheck, Images, Flag, ChevronLeft, ChevronRight, ExternalLink, Check } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { AGENTS } from '../../data/listings.js';
import { UNITS, convertSize, fullPrice, purposeLabel, initials } from '../../lib/format.js';
import { Button, Field, Modal, Empty, Status, cx } from '../../components/ui.jsx';
import PropertyCard, { FavouriteButton, mapLink } from '../../components/PropertyCard.jsx';
import PinMap from '../../components/PinMap.jsx';

const NEARBY = [
  ['Schools', 'Community school', '0.8 km'],
  ['Healthcare', 'General hospital', '2.4 km'],
  ['Dining & Markets', 'Main commercial market', '1.2 km'],
  ['Parks', 'Neighbourhood park', '0.3 km'],
  ['Mosques', 'Central mosque', '0.4 km'],
];
const REASONS = ['Incorrect information', 'Property no longer available', 'Duplicate property', 'Fake listing', 'Other'];

function Gallery({ listing }) {
  const [open, setOpen] = useState(null);
  const photos = listing.photos;
  const step = (d) => setOpen((open + d + photos.length) % photos.length);
  return (
    <>
      <div className={cx('gallery', `gallery-${Math.min(photos.length, 3)}`)}>
        {photos.slice(0, 3).map((src, i) => (
          <button key={src} type="button" onClick={() => setOpen(i)}>
            <img src={src} alt={`${listing.title}, photo ${i + 1}`} />
          </button>
        ))}
        <button type="button" className="gallery-all" onClick={() => setOpen(0)}><Images size={15} /> View all {photos.length} photos</button>
      </div>
      {open !== null && (
        <Modal title={`Photo ${open + 1} of ${photos.length}`} onClose={() => setOpen(null)} wide>
          <img className="lightbox" src={photos[open]} alt="" />
          {photos.length > 1 && (
            <div className="row between">
              <Button variant="outline" size="sm" onClick={() => step(-1)}><ChevronLeft size={15} /> Previous</Button>
              <Button variant="outline" size="sm" onClick={() => step(1)}>Next <ChevronRight size={15} /></Button>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}

function ContactCard({ listing }) {
  const { addInquiry, role, account, profiles, toast } = useStore();
  const base = AGENTS[listing.ownerId] ?? AGENTS.ahmed;
  const agent = base.id === 'ahmed' ? { ...base, ...profiles.agent } : base;
  const user = role === 'buyer' ? account('buyer') : null;
  const blank = {
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '+92 ',
    message: `I am interested in ${listing.id} (${listing.title}). Please share more details and availability for a site visit.`,
    callback: false,
  };
  const [form, setForm] = useState(blank);
  const [reveal, setReveal] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const message = form.callback ? `${form.message}\n\nPlease call me back.` : form.message;
    addInquiry({ listingId: listing.id, name: form.name, email: form.email, phone: form.phone, message, mine: role === 'buyer' });
    setSent(true);
    toast('Inquiry sent (demo)');
  };

  return (
    <aside className="contact card">
      <div className="row">
        <span className="avatar avatar-lg">{initials(agent.name)}</span>
        <div>
          <strong>{agent.name} <BadgeCheck size={15} className="accent" /></strong>
          <small>{agent.agency}</small>
          <small className="accent">Verified agent · Member since {agent.since}</small>
        </div>
      </div>
      <Button variant="soft" block onClick={() => setReveal(true)}><Phone size={15} /> {reveal ? '+92 300 0000000 (demo number)' : '+92 300 ••• •••• (Reveal)'}</Button>
      <Button variant="soft" block onClick={() => toast('WhatsApp is not connected in this demo')}><MessageCircle size={15} /> Chat on WhatsApp</Button>
      {sent ? (
        <div className="notice notice-green">
          <Check size={16} />
          <span>
            <strong>Inquiry sent.</strong> The agent will see it in their portal.
            {role === 'buyer' && <> <Link to="/buyer/inquiries">View my inquiries</Link></>}
          </span>
        </div>
      ) : (
        <form onSubmit={submit} className="stack">
          <Field label="Your full name"><input className="input" required value={form.name} onChange={set('name')} placeholder="e.g. Asad Siddiqui" /></Field>
          <Field label="Email address"><input className="input" type="email" required value={form.email} onChange={set('email')} placeholder="name@example.com" /></Field>
          <Field label="Mobile phone number"><input className="input" value={form.phone} onChange={set('phone')} /></Field>
          <Field label="Inquiry message"><textarea className="input" rows={4} required value={form.message} onChange={set('message')} /></Field>
          <label className="check"><input type="checkbox" checked={form.callback} onChange={(e) => setForm({ ...form, callback: e.target.checked })} /> Request an immediate call back</label>
          <button type="submit" className="btn btn-dark btn-block"><Send size={15} /> Send direct inquiry</button>
        </form>
      )}
      <p className="notice"><ShieldCheck size={16} /><span><strong>Safety tip:</strong> always verify allotment letters and transfer documents at the society office before making payments.</span></p>
    </aside>
  );
}

function Report({ listing, onClose }) {
  const { addReport, role, account, toast } = useStore();
  const [reason, setReason] = useState(REASONS[0]);
  const [detail, setDetail] = useState('');
  const submit = (e) => {
    e.preventDefault();
    addReport({ listingId: listing.id, by: role === 'buyer' ? account('buyer').name : 'Visitor', reason, detail: detail || 'No further details.' });
    toast('Report sent to the review team');
    onClose();
  };
  return (
    <Modal title="Report this listing" onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field label="Reason">
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>{REASONS.map((r) => <option key={r}>{r}</option>)}</select>
        </Field>
        <Field label="Details (optional)"><textarea className="input" rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} /></Field>
        <div className="row end">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <button type="submit" className="btn btn-primary">Send report</button>
        </div>
      </form>
    </Modal>
  );
}

export default function PropertyDetails() {
  const { id } = useParams();
  const { listingById, activeListings, updateListing, role, toast } = useStore();
  const listing = listingById(id);
  const [unit, setUnit] = useState('marla');
  const [place, setPlace] = useState('All');
  const [report, setReport] = useState(false);

  useEffect(() => {
    if (!listing) return;
    if (listing.status === 'active') updateListing(listing.id, { views: listing.views + 1 });
    setUnit(['apartment', 'shop', 'commercial'].includes(listing.type) ? 'sqft' : 'marla');
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Unpublished listings can only be previewed by their owner or an administrator.
  const unpublished = ['draft', 'pending', 'rejected', 'removed'].includes(listing?.status);
  const mayPreview = role === 'admin' || (role === 'agent' && listing?.ownerId === 'ahmed');

  if (!listing || (unpublished && !mayPreview)) {
    return (
      <div className="container section">
        <Empty title="Property not found" text="It may have been removed or the link is incorrect.">
          <Button to="/explore">Explore properties</Button>
        </Empty>
      </div>
    );
  }

  const similar = activeListings
    .filter((l) => l.id !== listing.id && l.cityId === listing.cityId && l.type === listing.type)
    .sort((a, b) => Math.abs(a.price - listing.price) - Math.abs(b.price - listing.price))
    .slice(0, 3);
  const units = Object.keys(UNITS);
  const facts = [
    listing.beds && [BedDouble, 'Bedrooms', `${listing.beds} Beds`],
    listing.baths && [Bath, 'Bathrooms', `${listing.baths} Baths`],
    [Ruler, 'Land area', convertSize(listing.sqft, unit), () => setUnit(units[(units.indexOf(unit) + 1) % units.length])],
    listing.type !== 'plot' && [Layers, 'Floors', listing.floors ?? 1],
    listing.type !== 'plot' && [Car, 'Parking', `${listing.parking ?? 1} Cars`],
    listing.type !== 'plot' && [Sofa, 'Furnishing', listing.furnishing ?? 'Unfurnished'],
  ].filter(Boolean);
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast('Link copied');
    } catch {
      toast('Copy the link from the address bar');
    }
  };

  return (
    <div className="details">
      <div className="container">
        <p className="crumbs">
          <Link to="/">Home</Link> / <Link to="/explore">Explore Properties</Link> / <Link to={`/explore?city=${listing.cityId}`}>{listing.city}</Link> / Property Details
        </p>
        {listing.status !== 'active' ? (
          <p className="notice notice-amber">This is a preview. The listing is <Status value={listing.status} /> and is not visible to buyers.</p>
        ) : !activeListings.some((l) => l.id === listing.id) && (
          <p className="notice notice-amber">This is a preview. The owner’s account is not active, so buyers cannot find this listing.</p>
        )}
        <Gallery key={listing.id} listing={listing} />

        <div className="details-head">
          <div>
            <span className={cx('tag', listing.purpose === 'rent' && 'tag-rent')}>{purposeLabel(listing.purpose)}</span>
            <h1>{listing.title}</h1>
            <p className="loc"><MapPin size={15} /> {listing.area}, {listing.city} · {listing.id}</p>
          </div>
          <div className="details-price">
            <strong>{fullPrice(listing.price, listing.purpose)}</strong>
            {listing.negotiable && <small className="muted">Negotiable</small>}
            <div className="row end">
              <FavouriteButton id={listing.id} className="fav-inline" />
              <Button variant="outline" size="sm" onClick={share}><Share2 size={14} /> Share</Button>
              <Button to={mapLink(listing)} variant="outline" size="sm"><MapPin size={14} /> View on map</Button>
            </div>
          </div>
        </div>

        <div className="details-grid">
          <div className="stack stack-lg">
            <div className="facts-grid card">
              {facts.map(([Icon, label, value, action]) => (
                <div key={label}>
                  <span className="fact-icon"><Icon size={17} /></span>
                  <small>{label} {action && <button type="button" className="link" onClick={action}>Switch units</button>}</small>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            <section>
              <h2>About this property</h2>
              {listing.description.split('\n').filter(Boolean).map((p) => <p key={p} className="muted">{p}</p>)}
              {listing.aiGenerated && <p className="small muted">Description drafted with the AI assistant and reviewed by the agent.</p>}
              <div className="chips">{listing.amenities.map((a) => <span key={a} className="chip on"><Check size={13} /> {a}</span>)}</div>
            </section>

            <section className="card card-pad">
              <div className="row between wrap">
                <div>
                  <h2>Location &amp; neighbourhood</h2>
                  <p className="muted">{listing.area}, {listing.city}</p>
                </div>
                <a className="btn btn-outline btn-sm" href={`https://www.google.com/maps?q=${listing.lat},${listing.lng}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open in Google Maps</a>
              </div>
              <div className="chips">
                {['All', ...NEARBY.map((n) => n[0])].map((c) => <button key={c} type="button" className={cx('chip', place === c && 'on')} onClick={() => setPlace(c)}>{c}</button>)}
              </div>
              <PinMap lat={listing.lat} lng={listing.lng} height={300} />
              <div className="nearby">
                {NEARBY.filter((n) => place === 'All' || n[0] === place).map(([, name, km]) => (
                  <div key={name}><strong>{name}</strong><span>{km} · sample distance</span></div>
                ))}
              </div>
            </section>

            <button type="button" className="link link-muted" onClick={() => setReport(true)}><Flag size={14} /> Report this listing</button>
          </div>
          <ContactCard key={listing.id} listing={listing} />
        </div>

        {similar.length > 0 && (
          <section className="section-sm">
            <div className="row between">
              <h2>Similar properties nearby</h2>
              <Link to={`/explore?city=${listing.cityId}&type=${listing.type}&purpose=${listing.purpose}`} className="link">View all</Link>
            </div>
            <div className="grid grid-3">{similar.map((l) => <PropertyCard key={l.id} listing={l} />)}</div>
          </section>
        )}
      </div>
      {report && <Report listing={listing} onClose={() => setReport(false)} />}
    </div>
  );
}
