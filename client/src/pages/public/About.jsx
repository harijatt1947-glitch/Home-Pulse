import { Map, Search, LineChart, Network, ShieldCheck, Eye, Sparkles, Lightbulb, Check } from 'lucide-react';
import { Button, Eyebrow } from '../../components/ui.jsx';
import MapArt from '../../components/MapArt.jsx';

const DIFFERENT = [
  [Map, 'Map-First Discovery', 'Explore properties through locations and neighbourhoods instead of relying only on endless listing pages.'],
  [Search, 'Location-Based Search', 'Search by city, society, area, or a specific location to discover relevant properties around you.'],
  [LineChart, 'Smarter Property Insights', 'Understand property clusters and compare local price information to make better-informed searches.'],
  [Network, 'Connected Property Experience', 'Bring property discovery, agent connections, saved properties, and search alerts into one platform.'],
];
const BELIEFS = [
  [ShieldCheck, 'Trust', 'Build confidence through clearer property information and verification processes.'],
  [Eye, 'Transparency', 'Make property details and location-based insights easier to understand.'],
  [Sparkles, 'Simplicity', 'Create an intuitive experience that makes property discovery easier.'],
  [Lightbulb, 'Innovation', 'Use thoughtful technology to improve how people explore real estate.'],
];

export default function About() {
  return (
    <>
      <section className="section">
        <div className="container split">
          <div>
            <Eyebrow>About HomePulse</Eyebrow>
            <h1 className="h1">Helping you find more than a property. Helping you find your place.</h1>
            <p className="lead">HomePulse makes property discovery in Pakistan more intuitive by bringing locations, neighbourhood insights, and property listings together in one connected experience.</p>
            <div className="row wrap">
              <Button to="/explore">Explore Properties</Button>
              <Button to="/how-it-works" variant="outline">How It Works</Button>
            </div>
          </div>
          <img className="photo" src="/images/villa-garden.jpg" alt="Modern villa" />
        </div>
      </section>

      <section className="section section-white">
        <div className="container split">
          <div>
            <Eyebrow>Our story</Eyebrow>
            <h2 className="h2">Property discovery should feel simpler.</h2>
            <p className="muted">Finding the right property is about more than browsing listings. It means understanding locations, comparing opportunities, and exploring the neighbourhoods that fit your needs.</p>
            <p className="muted">HomePulse brings property discovery and map-based exploration together, helping people move from broad searches to more informed property decisions.</p>
            <blockquote>“Less scrolling. More understanding.”</blockquote>
          </div>
          <img className="photo" src="/images/city-gulberg.jpg" alt="Aerial view of a planned neighbourhood" />
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <Eyebrow>Our mission</Eyebrow>
          <h2 className="h1">Make property discovery clearer, smarter, and more accessible.</h2>
          <p>We aim to connect people with the properties and locations that matter to them through an intuitive, map-first discovery experience.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="vision" style={{ backgroundImage: 'linear-gradient(90deg, #0d2b24e6, #0d2b2433), url(/images/city-sunset.jpg)' }}>
            <h2>Our Vision</h2>
            <p><strong>To make finding the right place a more informed experience for everyone.</strong></p>
            <p>We envision a property discovery experience where people can explore neighbourhoods, understand local markets, and discover opportunities with greater clarity.</p>
          </div>
        </div>
      </section>

      <section className="section section-tint center">
        <div className="container">
          <h2 className="h2">What makes HomePulse different?</h2>
          <p className="lead">Four core design foundations that change how properties are discovered.</p>
          <div className="grid grid-2 left">
            {DIFFERENT.map(([Icon, title, text], i) => (
              <div key={title} className="card card-pad">
                <div className="row between"><small className="muted">0{i + 1}</small><Icon size={20} className="accent" /></div>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <Eyebrow>Our philosophy</Eyebrow>
          <h2 className="h2">What we believe in</h2>
          <div className="grid grid-4">
            {BELIEFS.map(([Icon, title, text]) => (
              <div key={title} className="belief"><Icon size={20} /><h3>{title}</h3><p className="muted">{text}</p></div>
            ))}
          </div>
          <div className="backing">
            <strong>How we back it up:</strong>
            {['Verified agent & owner accounts', 'Listings expire automatically', 'Report any listing', 'Protected contact visibility'].map((t) => <span key={t}><Check size={14} /> {t}</span>)}
          </div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container split">
          <div>
            <Eyebrow>Local focus</Eyebrow>
            <h2 className="h2">Built around the way Pakistan explores property.</h2>
            <p>From established residential societies to growing urban neighbourhoods, HomePulse brings location-focused property discovery into one experience.</p>
            <div className="units-box">
              <small>Local property language</small>
              <strong>10 Marla = 0.5 Kanal = 2,722 sq ft = 302 sq yd</strong>
              <span>Based on a standard marla of 272.25 sq ft. Some societies use different sizes.</span>
            </div>
          </div>
          <img className="photo" src="/images/building-arcade.jpg" alt="Commercial building" />
        </div>
      </section>

      <section className="section center">
        <div className="container">
          <h2 className="h2">A better experience for everyone</h2>
          <div className="grid grid-2 left">
            <div className="card card-pad">
              <Eyebrow>For property seekers</Eyebrow>
              <h3>Find a place that feels right.</h3>
              <p className="muted">Explore neighbourhoods, discover properties, compare options, and save the listings that interest you.</p>
              <MapArt />
              <p><Button to="/explore">Explore Properties</Button></p>
            </div>
            <div className="card card-pad card-dark">
              <Eyebrow>For agents &amp; owners</Eyebrow>
              <h3>Bring your properties into view.</h3>
              <p>Create property listings, manage inquiries, and monitor listing performance through your HomePulse workspace.</p>
              <img className="photo" src="/images/house-terrace.jpg" alt="" />
              <p><Button to="/register/agent" variant="lime">Get Started</Button></p>
              <small>Agent and owner accounts are verified before publishing.</small>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
