import { Link } from 'react-router-dom';
import { Check, Search, MapPin, Bell, Bookmark } from 'lucide-react';
import { Button, Eyebrow, Faq } from '../../components/ui.jsx';
import MapArt from '../../components/MapArt.jsx';

const STEPS = [
  {
    label: 'Search a location', title: 'Start with a location.',
    text: 'Search for a city, neighbourhood, or society to discover properties around the places that matter to you.',
    points: ['Search by city, society, area or specific block.', 'Suggestions appear as you type.', 'The map jumps straight to the place you choose.'],
    art: (
      <div className="demo-box">
        <div className="demo-input"><Search size={15} /> DHA Phase 5, Lahore</div>
        {[['DHA Phase 5', 'Lahore, Punjab', 'Society'], ['DHA Phase 5, Block K', 'Near the commercial spine', 'Block'], ['DHA Phase 5, Block D', 'Sports complex avenue', 'Block'], ['DHA Phase 6', 'Main Boulevard', 'Society']].map(([n, s, k]) => (
          <div key={n} className="demo-row"><MapPin size={15} /><span><strong>{n}</strong><small>{s}</small></span><em>{k}</em></div>
        ))}
      </div>
    ),
  },
  {
    label: 'Explore the map', title: 'Explore beyond the listings.',
    text: 'Zoom into neighbourhoods, explore property clusters, and understand local market prices at a glance.',
    points: ['Clusters show the number of properties and the average asking price.', 'Zoom from a city overview down to a single property.', 'Colours show the price band at a glance.'],
    art: <MapArt className="mapart-tall" />,
  },
  {
    label: 'Refine the area', title: 'Find what fits your needs.',
    text: 'Use filters to set the property type and budget, or search within a radius or your own drawn area.',
    points: ['Filter by type, budget, marla or kanal size, and bedrooms.', 'Search within an adjustable radius of up to 30 km.', 'Draw your own boundary to focus on target streets.'],
    art: <MapArt className="mapart-tall" radius />,
  },
  {
    label: 'Save and stay informed', title: 'Save what matters. Stay informed.',
    text: 'Save favourite properties and searches, then receive alerts when new properties match your preferences.',
    points: ['Save favourites in one tap.', 'Keep a search so you never set the filters twice.', 'Get immediate or daily notifications.'],
    art: (
      <div className="demo-box">
        <div className="demo-photos">
          {[['house-modern', 'PKR 4.8 Crore'], ['house-arches', 'PKR 2.2 Crore'], ['house-courtyard', 'PKR 6.1 Crore']].map(([i, p]) => (
            <figure key={i}><img src={`/images/${i}.jpg`} alt="" /><figcaption>{p}</figcaption></figure>
          ))}
        </div>
        <div className="demo-row"><Bookmark size={15} /><span><strong>Houses in DHA Phase 5 · 1.5–4.5 Cr</strong><small>4+ beds · Daily digest</small></span><em>Active</em></div>
        <div className="demo-row"><Bell size={15} /><span><strong>3 new properties match your saved search</strong><small>Just now</small></span></div>
      </div>
    ),
  },
];

const FAQ = [
  ['Is every listing on HomePulse verified?', 'Listings can only be published by agents and owners whose accounts have been verified, and a Verified badge appears on their listings. Users can also report listings, which the HomePulse team reviews.'],
  ['Can I search within a specific area?', 'Yes. Choose a radius of up to 30 km around any point, or draw your own boundary on the map. Only properties inside that area are shown.'],
  ['Do I need an account to explore properties?', 'No. Browsing the map and property pages is open to everyone.'],
  ['Can I save properties and receive alerts?', 'Yes. With an account and a verified email address you can save favourites and searches and receive alerts.'],
];

export default function HowItWorks() {
  return (
    <>
      <section className="section center section-tint">
        <div className="container">
          <Eyebrow>How HomePulse works</Eyebrow>
          <h1 className="h1">From a broad search to the right front door.</h1>
          <p className="lead">Discover properties, explore neighbourhoods, and find the right place through a smarter map-first property experience.</p>
          <MapArt className="mapart-banner" radius>
            <Link to="/property/HP-00128" className="art-card art-card-right">
              <img src="/images/villa-evening.jpg" alt="" />
              <span><small>Verified listing</small><strong>Modern Family House</strong><b>PKR 4.8 Crore</b></span>
            </Link>
          </MapArt>
          <div className="stages card">
            {['Search', 'Explore', 'Refine', 'Save'].map((s, i) => <a key={s} href={`#step-${i + 1}`}><b>0{i + 1}</b><span><small>Stage {i + 1}</small>{s}</span></a>)}
          </div>
        </div>
      </section>

      {STEPS.map((s, i) => (
        <section key={s.title} id={`step-${i + 1}`} className={`section ${i % 2 ? 'section-tint' : 'section-white'}`}>
          <div className={`container split ${i % 2 ? '' : 'split-reverse'}`}>
            <div>
              <p className="step-label"><b>0{i + 1}</b> {s.label}</p>
              <h2 className="h2">{s.title}</h2>
              <p className="muted">{s.text}</p>
              <ul className="checklist">{s.points.map((p) => <li key={p}><Check size={15} />{p}</li>)}</ul>
            </div>
            <div>
              <p className="art-note">Illustrative interface preview</p>
              {s.art}
            </div>
          </div>
        </section>
      ))}

      <section className="section section-white">
        <div className="container narrow">
          <h2 className="h2 center">Frequently asked questions</h2>
          <Faq items={FAQ} />
        </div>
      </section>

      <section className="section section-dark center">
        <div className="container">
          <h2 className="h2">Your next place starts with a better search.</h2>
          <p>Explore locations, compare properties, and discover your next opportunity with HomePulse.</p>
          <div className="row center-row wrap">
            <Button to="/explore" variant="lime">Explore Properties</Button>
            <Button to="/get-started" variant="light">Get Started</Button>
          </div>
        </div>
      </section>
    </>
  );
}
