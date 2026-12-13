import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Map, MapPin, SlidersHorizontal, ShieldCheck, Search, Heart } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { CITIES } from '../../data/locations.js';
import { TYPES } from '../../lib/format.js';
import { Button, Eyebrow, Segmented, Tabs, Empty } from '../../components/ui.jsx';
import PropertyCard from '../../components/PropertyCard.jsx';
import MapArt from '../../components/MapArt.jsx';

const FEATURES = [
  [Map, 'Smart Map Discovery', 'Explore property locations visually.'],
  [MapPin, 'Intelligent Price Insights', 'Understand property prices by area.'],
  [SlidersHorizontal, 'Advanced Search', 'Find with precise filters.'],
  [ShieldCheck, 'Verified Listings', 'Find verified agents and owners.'],
];
const STEPS = [
  [Search, 'Search Your Location', 'Choose a city, area, or preferred location.'],
  [Map, 'Explore the Map', 'Discover properties and price insights in context.'],
  [SlidersHorizontal, 'Refine Your Search', 'Apply property, price, size and bedroom filters.'],
  [Heart, 'View & Save Details', 'Review photos, details and trusted contacts.'],
];
const SMART = [
  ['Location-Based Discovery', 'Explore properties through an interactive map, not only a long list.'],
  ['Market Price Insights', 'Understand average, minimum and maximum prices across areas.'],
  ['Flexible Area Search', 'Search within a radius up to 30 km or draw your own area.'],
  ['Personalised Property Experience', 'Save favourite properties and searches, then receive useful alerts.'],
];
const FILTERS = {
  all: () => true,
  sale: (l) => l.purpose === 'sale',
  rent: (l) => l.purpose === 'rent',
  house: (l) => l.type === 'house',
  apartment: (l) => l.type === 'apartment',
};
const PRICES = [['', 'No minimum'], ['5000000', '50 Lac'], ['10000000', '1 Cr'], ['30000000', '3 Cr'], ['50000000', '5 Cr'], ['100000000', '10 Cr']];
const RENTS = [['', 'No minimum'], ['25000', '25K'], ['50000', '50K'], ['100000', '1 Lac'], ['250000', '2.5 Lac'], ['500000', '5 Lac']];

function SearchBar() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ city: 'lahore', purpose: 'sale', type: '', min: '', max: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const prices = form.purpose === 'sale' ? PRICES : RENTS;
  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(form).filter(([, v]) => v));
    navigate(`/explore?${params}`);
  };
  return (
    <form className="searchbar card" onSubmit={submit}>
      <label>
        <span>Location</span>
        <select value={form.city} onChange={set('city')}>
          {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <Segmented options={[['sale', 'Buy'], ['rent', 'Rent']]} value={form.purpose} onChange={(purpose) => setForm({ ...form, purpose, min: '', max: '' })} />
      <label>
        <span>Property type</span>
        <select value={form.type} onChange={set('type')}>
          <option value="">All properties</option>
          {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </label>
      <label>
        <span>Min price</span>
        <select value={form.min} onChange={set('min')}>
          {prices.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <label>
        <span>Max price</span>
        <select value={form.max} onChange={set('max')}>
          {prices.map(([v, l]) => <option key={v} value={v}>{v ? l : 'No maximum'}</option>)}
        </select>
      </label>
      <button type="submit" className="btn btn-primary"><Search size={16} /> Search</button>
    </form>
  );
}

export default function Home() {
  const { activeListings } = useStore();
  const [tab, setTab] = useState('all');
  const cards = activeListings.filter(FILTERS[tab]).slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <Eyebrow>A smarter way to find property</Eyebrow>
            <h1 className="h1">Find Your Place.<br /><span>Discover Your Possibilities.</span></h1>
            <p className="lead">Explore properties across Pakistan with intelligent map discovery, location-based search, and real market insights.</p>
            <div className="row wrap">
              <Button to="/explore">Explore properties <ChevronRight size={16} /></Button>
              <Button to="/how-it-works" variant="outline">Discover how it works</Button>
            </div>
            <div className="ticks">
              {['Residential & Commercial', 'Buy & Rent', 'Location-Based'].map((t) => <span key={t}><Check size={14} /> {t}</span>)}
            </div>
          </div>
          <div className="hero-art">
            <img src="/images/house-modern.jpg" alt="Contemporary family home" />
            <span className="float-tag"><Map size={14} /> Map intelligence active</span>
            <MapArt>
              <Link to="/property/HP-00128" className="art-card">
                <img src="/images/house-modern.jpg" alt="" />
                <span>
                  <small>Selected property</small>
                  <strong>Modern Family House</strong>
                  <b>PKR 4.8 Crore</b>
                </span>
              </Link>
            </MapArt>
          </div>
        </div>
        <div className="container">
          <div className="feature-strip">
            {FEATURES.map(([Icon, title, text]) => (
              <div key={title}>
                <Icon size={18} />
                <span><strong>{title}</strong><small>{text}</small></span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section center">
        <div className="container">
          <Eyebrow>Find your match</Eyebrow>
          <h2 className="h2">Your Next Property Starts Here.</h2>
          <p className="lead">Find the right property with search tools designed around your needs.</p>
          <SearchBar />
        </div>
      </section>

      <section className="section section-flush center">
        <div className="container">
          <Eyebrow>Curated for you</Eyebrow>
          <h2 className="h2">Explore Properties Worth Discovering.</h2>
          <p className="lead">A considered selection of distinctive homes, plots and spaces across Pakistan.</p>
          <Tabs value={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All Properties' }, { id: 'sale', label: 'For Sale' }, { id: 'rent', label: 'For Rent' }, { id: 'house', label: 'Houses' }, { id: 'apartment', label: 'Apartments' }]} />
          {cards.length ? (
            <div className="grid grid-3 left">{cards.map((l) => <PropertyCard key={l.id} listing={l} />)}</div>
          ) : <Empty title="No properties in this group yet" />}
          <p><Button to="/explore" variant="outline">Explore all properties <ChevronRight size={16} /></Button></p>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container split">
          <div>
            <Eyebrow>Map-first discovery</Eyebrow>
            <h2 className="h2">Explore More Than Properties. Understand Locations.</h2>
            <p>Discover how property prices, availability, and opportunities change from one area to another.</p>
            <dl className="figures">
              <div><dt>Selected area</dt><dd>DHA Phase 6</dd></div>
              <div><dt>Properties</dt><dd>128</dd></div>
              <div><dt>Average price</dt><dd>PKR 4.9 Crore</dd></div>
            </dl>
            <Button to="/explore?city=lahore&area=dha6" variant="lime">Explore interactive map <ChevronRight size={16} /></Button>
          </div>
          <MapArt className="mapart-tall">
            <div className="art-steps"><span><b>01</b> City overview</span><span><b>02</b> Area insights</span><span><b>03</b> Property detail</span></div>
          </MapArt>
        </div>
      </section>

      <section className="section center">
        <div className="container">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="h2">Find Your Property in Four Simple Steps.</h2>
          <p className="lead">From a city-wide view to the right front door, HomePulse keeps every step clear.</p>
          <div className="grid grid-4">
            {STEPS.map(([Icon, title, text], i) => (
              <div key={title} className="step">
                <small>0{i + 1}</small>
                <span><Icon size={20} /></span>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </div>
            ))}
          </div>
          <Link to="/how-it-works" className="link">See how HomePulse works <ChevronRight size={14} /></Link>
        </div>
      </section>

      <section className="section section-tint">
        <div className="container split">
          <div>
            <Eyebrow>Built around location</Eyebrow>
            <h2 className="h2">Property Discovery, Made More Intelligent.</h2>
            <ol className="numbered">
              {SMART.map(([title, text], i) => (
                <li key={title}><small>0{i + 1}</small><span><strong>{title}</strong><span className="muted">{text}</span></span></li>
              ))}
            </ol>
          </div>
          <MapArt className="mapart-tall" radius>
            <div className="art-insight"><small>Area insight</small><strong>PKR 48 Lakh / Marla</strong><span>Average in selected area</span></div>
          </MapArt>
        </div>
      </section>

      <section className="section center">
        <div className="container">
          <Eyebrow>Explore Pakistan</Eyebrow>
          <h2 className="h2">Discover Properties Across Pakistan.</h2>
          <p className="lead">Start with a city, then get to know every neighbourhood through the map.</p>
          <div className="grid grid-3">
            {CITIES.map((c) => (
              <Link key={c.id} to={`/explore?city=${c.id}`} className="city-tile">
                <img src={c.image} alt="" loading="lazy" />
                <span><strong>{c.name}</strong><small>Explore on the map <ChevronRight size={13} /></small></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-dark center">
        <div className="container">
          <Eyebrow>Your next chapter</Eyebrow>
          <h2 className="h2">Your Next Move Starts with the Right Location.</h2>
          <p>Explore properties, compare areas, and discover the possibilities waiting for you.</p>
          <div className="row center-row wrap">
            <Button to="/explore" variant="lime">Start exploring</Button>
            <Button to="/get-started" variant="light">Create your account</Button>
          </div>
        </div>
      </section>
    </>
  );
}
