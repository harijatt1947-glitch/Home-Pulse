import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldCheck, Clock, Home, Building2, Flag, ChevronRight, ChevronDown, Plus } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { CITIES, cityById } from '../../data/locations.js';
import { INITIAL_STATE } from '../../data/seed.js';
import { BAND_COLORS, SQFT_PER_MARLA, TYPES, bandRanges, shortPrice, today, nowStamp } from '../../lib/format.js';
import { Button, Confirm, Field, Modal, Stat, Status, cx } from '../../components/ui.jsx';
import Chart, { ShareList } from '../../components/Charts.jsx';
import PinMap from '../../components/PinMap.jsx';
import { Details, PageHead } from './shared.jsx';

const DAYS = ['28 Oct', '3 Nov', '9 Nov', '15 Nov', '21 Nov', '27 Nov', 'Today'];
const ACTIVITY = {
  '30': { labels: DAYS, series: [[120, 190, 280, 250, 370, 390, 470], [90, 150, 170, 260, 300, 340, 420], [40, 70, 110, 120, 190, 210, 280]] },
  '90': { labels: ['Sep', 'mid Sep', 'Oct', 'mid Oct', 'Nov', 'mid Nov', 'Dec'], series: [[340, 520, 610, 780, 890, 960, 1120], [280, 390, 480, 560, 700, 790, 930], [150, 240, 300, 380, 450, 540, 610]] },
};

export function Dashboard() {
  const { listings, applications, reports, audit } = useStore();
  const [period, setPeriod] = useState('30');
  const data = ACTIVITY[period];
  const count = (s) => listings.filter((l) => l.status === s).length;
  const pendingApps = applications.filter((a) => a.status === 'Pending').length;
  const pendingReports = reports.filter((r) => r.status === 'Pending').length;
  const actions = [
    [ShieldCheck, 'Verification requests', pendingApps, '/admin/verification'],
    [Home, 'Listings awaiting moderation', count('pending'), '/admin/listings'],
    [Flag, 'Unresolved user reports', pendingReports, '/admin/reports'],
    [Clock, 'Expired listings to review', count('expired'), '/admin/listings'],
  ];
  return (
    <>
      <PageHead title="Platform Overview" text="Monitor HomePulse activity, manage platform operations, and review important updates.">
        <span className="sample">Sample data</span>
      </PageHead>
      <div className="grid grid-6">
        <Stat label="Total users" value="24,892" icon={Users} to="/admin/users" />
        <Stat label="Verified agents" value="1,284" icon={ShieldCheck} to="/admin/verification" />
        <Stat label="Pending verifications" value={pendingApps} icon={Clock} to="/admin/verification" />
        <Stat label="Total listings" value={listings.filter((l) => l.status !== 'draft').length.toLocaleString()} icon={Building2} to="/admin/listings" />
        <Stat label="Active listings" value={count('active').toLocaleString()} icon={Home} to="/admin/listings" />
        <Stat label="Pending reports" value={pendingReports} icon={Flag} to="/admin/reports" />
      </div>
      <div className="cols cols-2-1">
        <section className="card card-pad">
          <div className="card-head">
            <div><h2>Platform activity</h2><p className="muted small">Registrations, listings and approvals</p></div>
            <select className="input input-auto" value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period">
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
          <Chart labels={data.labels} series={['Registrations', 'New listings', 'Approvals'].map((name, i) => ({ name, values: data.series[i] }))} height={240} />
        </section>
        <section className="card card-pad">
          <h2>Pending actions</h2>
          <p className="muted small">Items that need your attention</p>
          {actions.map(([Icon, label, n, to]) => (
            <Link key={label} to={to} className="action-row">
              <span className="stat-icon"><Icon size={16} /></span>
              <span><strong>{label}</strong><small>Open review queue</small></span>
              <b>{n}</b>
              <ChevronRight size={15} />
            </Link>
          ))}
        </section>
      </div>
      <section className="card">
        <div className="card-head card-pad"><h2>Recent platform activity</h2><Link to="/admin/audit" className="link">View audit logs</Link></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Activity</th><th>Administrator</th><th>Related item</th><th>Date &amp; time</th></tr></thead>
            <tbody>
              {audit.slice(0, 5).map((a) => <tr key={a.id}><td><strong>{a.action}</strong></td><td>{a.admin}</td><td>{a.target} {a.targetId}</td><td>{a.time}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function LocationForm({ location, onClose, onSave }) {
  const [form, setForm] = useState(location ?? { name: '', kind: 'society', cityId: 'lahore', lat: '', lng: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const city = cityById(form.cityId);
    onSave({ ...form, name: form.name.trim(), lat: form.lat === '' ? city.lat : Number(form.lat), lng: form.lng === '' ? city.lng : Number(form.lng) });
  };
  return (
    <Modal title={location ? 'Edit location' : 'Add location'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field label="Name"><input className="input" required value={form.name} onChange={set('name')} placeholder="e.g. DHA Phase 7" /></Field>
        <div className="grid grid-2">
          <Field label="Type"><select className="input" value={form.kind} onChange={set('kind')}><option value="area">Area</option><option value="society">Society</option><option value="block">Block</option></select></Field>
          <Field label="Parent city"><select className="input" value={form.cityId} onChange={set('cityId')} disabled={Boolean(location)}>{CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Latitude"><input className="input" type="number" step="any" min="-90" max="90" value={form.lat} onChange={set('lat')} placeholder="City centre" /></Field>
          <Field label="Longitude"><input className="input" type="number" step="any" min="-180" max="180" value={form.lng} onChange={set('lng')} placeholder="City centre" /></Field>
        </div>
        <div className="row end">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <button type="submit" className="btn btn-primary">Save location</button>
        </div>
      </form>
    </Modal>
  );
}

export function Locations() {
  const { areas, listings, patch, log, toast } = useStore();
  const [query, setQuery] = useState('');
  const [openCity, setOpenCity] = useState('lahore');
  const [selected, setSelected] = useState('dha6');
  const [form, setForm] = useState(null);
  const area = areas.find((a) => a.id === selected) ?? areas[0];
  const countIn = (fn) => listings.filter(fn).length;
  const used = countIn((l) => l.areaId === area.id);
  const q = query.toLowerCase();

  const save = (data) => {
    if (form === 'new') {
      const id = `area-${Date.now()}`;
      patch((s) => ({ addedAreas: [...s.addedAreas, { ...data, id, active: true, rate: 2000000, count: 0, updated: today() }] }));
      setSelected(id);
      setOpenCity(data.cityId);
      log({ action: 'Location Added', target: 'Location', targetId: id, note: data.name });
    } else {
      patch((s) => ({ areaPatches: { ...s.areaPatches, [area.id]: { ...s.areaPatches[area.id], name: data.name, kind: data.kind, lat: data.lat, lng: data.lng, updated: today() } } }));
      log({ action: 'Location Updated', target: 'Location', targetId: area.id, note: data.name, before: `Name: ${area.name}`, after: `Name: ${data.name}` });
    }
    setForm(null);
    toast('Location saved');
  };
  const toggle = () => {
    patch((s) => ({ areaPatches: { ...s.areaPatches, [area.id]: { ...s.areaPatches[area.id], active: !area.active, updated: today() } } }));
    log({ action: area.active ? 'Location Deactivated' : 'Location Activated', target: 'Location', targetId: area.id, note: area.name });
    toast(area.active ? 'Location deactivated' : 'Location activated');
  };

  return (
    <>
      <PageHead title="Location Management" text="Manage the cities, areas, societies, and blocks available across HomePulse.">
        <Button onClick={() => setForm('new')}><Plus size={16} /> Add location</Button>
      </PageHead>
      <section className="card locations">
        <div className="tree">
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search locations…" aria-label="Search locations" />
          <p className="tree-root">Pakistan</p>
          {CITIES.map((c) => {
            const children = areas.filter((a) => a.cityId === c.id && a.name.toLowerCase().includes(q));
            if (q && !children.length) return null;
            const open = q || openCity === c.id;
            return (
              <div key={c.id}>
                <button type="button" className="tree-city" aria-expanded={Boolean(open)} onClick={() => setOpenCity(openCity === c.id ? '' : c.id)}>
                  {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />} <strong>{c.name}</strong>
                  <small>{countIn((l) => l.cityId === c.id)} listings</small>
                </button>
                {open && children.map((a) => (
                  <button key={a.id} type="button" className={cx('tree-area', a.id === area.id && 'on')} onClick={() => setSelected(a.id)}>
                    <em>{a.kind}</em> {a.name} {!a.active && <span className="badge badge-gray">Inactive</span>}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
        <div className="card-pad stack">
          <div className="row between wrap">
            <div><p className="eyebrow">{area.kind}</p><h2>{area.name}</h2><p className="muted small">{cityById(area.cityId).name}, {cityById(area.cityId).province}, Pakistan</p></div>
            <Button variant="outline" size="sm" onClick={() => setForm('edit')}>Edit location</Button>
          </div>
          <Details items={[['Status', <Status key="s" value={area.active ? 'Active' : 'Inactive'} />], ['Parent', cityById(area.cityId).name], ['Associated listings', used], ['Last updated', area.updated ?? '18 Jun 2026']]} />
          <PinMap lat={area.lat} lng={area.lng} />
          <div className="notice notice-amber">
            <span><strong>Location availability.</strong> {used ? `This location cannot be deleted because ${used} listings use it. Deactivate it to prevent new selection.` : 'No listings use this location yet. Deactivate it to prevent new selection.'}</span>
            <Button variant="outline" size="sm" onClick={toggle}>{area.active ? 'Deactivate' : 'Activate'}</Button>
          </div>
        </div>
      </section>
      {form && <LocationForm location={form === 'edit' ? area : null} onClose={() => setForm(null)} onSave={save} />}
    </>
  );
}

const BAND_HINT = ['Mid from', 'Premium from', 'Ultra from'];

export function ClusterConfig() {
  const { config, patch, log, toast } = useStore();
  const [draft, setDraft] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const editing = draft !== null;
  const value = draft ?? config;
  const num = (k) => (e) => setDraft({ ...draft, [k]: e.target.value === '' ? '' : Number(e.target.value) });
  const band = (purpose, i) => (e) =>
    setDraft({ ...draft, bands: { ...draft.bands, [purpose]: draft.bands[purpose].map((v, j) => (j === i ? Number(e.target.value) : v)) } });

  const ascending = (c) => c.every((v, i) => v > 0 && (!i || v > c[i - 1]));
  const errors = [
    !(value.radius >= 20 && value.radius <= 120) && 'Cluster radius must be between 20 and 120 px.',
    !(value.minPoints >= 2 && value.minPoints <= 10) && 'Minimum cluster points must be between 2 and 10.',
    !(value.validity >= 7 && value.validity <= 365) && 'Listing validity must be between 7 and 365 days.',
    !(ascending(value.bands.sale) && ascending(value.bands.rent)) && 'Price band limits must increase from left to right.',
  ].filter(Boolean);

  const save = () => {
    const summary = (c) => `Radius ${c.radius} px, minimum ${c.minPoints}, validity ${c.validity} days`;
    patch(() => ({ config: { ...draft, updatedBy: 'Areeba Rahman', updatedAt: nowStamp() } }));
    log({ action: 'Cluster Configuration Updated', target: 'Configuration', targetId: 'CFG-001', note: summary(draft), before: summary(config), after: summary(draft) });
    setDraft(null);
    setConfirm(false);
    toast('Configuration saved. The map now uses it.');
  };

  const input = (label, key, unit, hint) => (
    <Field label={label} hint={hint}>
      <span className="unit-input"><input className="input" type="number" value={value[key]} disabled={!editing} onChange={num(key)} /><em>{unit}</em></span>
    </Field>
  );

  return (
    <>
      <PageHead title="Cluster Configuration" text="Configure how properties are grouped and displayed on the HomePulse discovery map.">
        {!editing && <Button onClick={() => setDraft(config)}>Edit Configuration</Button>}
      </PageHead>
      <div className="cols cols-2-1">
        <div className="stack">
          <section className="card card-pad">
            <h2>Map clustering</h2>
            <p className="muted small">Control how nearby properties group together on the discovery map.</p>
            <div className="grid grid-2">
              {input('Cluster radius', 'radius', 'px', 'Allowed range: 20–120 px')}
              {input('Minimum cluster points', 'minPoints', 'points', 'Allowed range: 2–10')}
            </div>
          </section>
          <section className="card card-pad">
            <h2>Listing validity</h2>
            <p className="muted small">Set the number of days a listing remains active.</p>
            <div className="grid grid-2">{input('Validity period', 'validity', 'days', 'Applies to new and renewed listings.')}</div>
          </section>
          <section className="card card-pad">
            <h2>Price bands</h2>
            <p className="muted small">Thresholds used for property price indicators (PKR).</p>
            {['sale', 'rent'].map((p) => (
              <div key={p} className="bands">
                <strong>{p === 'sale' ? 'For Sale' : 'For Rent'}</strong>
                <div className="band-list">{bandRanges(value.bands[p].map((v) => v || 0)).map((r, i) => <span key={i}><i style={{ background: BAND_COLORS[i] }} />{r}</span>)}</div>
                {editing && (
                  <div className="grid grid-3 grid-tight">
                    {value.bands[p].map((v, i) => <Field key={i} label={BAND_HINT[i]} hint={`PKR ${shortPrice(v || 0)}`}><input className="input" type="number" value={v} onChange={band(p, i)} /></Field>)}
                  </div>
                )}
              </div>
            ))}
          </section>
          {editing && (
            <div className="card card-pad stack">
              {errors.map((e) => <p key={e} className="notice notice-red">{e}</p>)}
              <div className="row between wrap">
                <button type="button" className="link" onClick={() => setDraft({ ...draft, ...INITIAL_STATE.config })}>Reset to defaults</button>
                <div className="row">
                  <Button variant="outline" onClick={() => setDraft(null)}>Cancel</Button>
                  <Button onClick={() => setConfirm(true)} disabled={errors.length > 0}>Save Changes</Button>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="stack">
          <section className="card card-pad">
            <h2>Current configuration</h2>
            <div className="check-row"><span>Cluster radius</span><strong>{config.radius} px</strong></div>
            <div className="check-row"><span>Minimum points</span><strong>{config.minPoints}</strong></div>
            <div className="check-row"><span>Listing validity</span><strong>{config.validity} days</strong></div>
            <p className="small muted">Last updated by <strong>{config.updatedBy}</strong>, {config.updatedAt}</p>
            <Link to="/admin/audit" className="link">View related audit entry</Link>
          </section>
          <section className="card card-pad">
            <h2>See the effect</h2>
            <p className="muted small">Saved settings apply to the live demo map straight away.</p>
            <Button to="/explore?city=lahore" variant="outline" block>Open discovery map</Button>
          </section>
        </div>
      </div>
      {confirm && <Confirm title="Save configuration changes?" text="The change will be recorded in the audit log and applies to the map immediately." confirmLabel="Confirm save" onClose={() => setConfirm(false)} onConfirm={save} />}
    </>
  );
}

export function Analytics() {
  const { listings, activeListings, areas, inquiries } = useStore();
  const [period, setPeriod] = useState('30');
  const [f, setF] = useState({ city: 'lahore', area: 'dha6', type: '', purpose: '' });
  const sale = Math.round((activeListings.filter((l) => l.purpose === 'sale').length / (activeListings.length || 1)) * 100);
  const matches = f.type && f.purpose ? activeListings.filter((l) => l.areaId === f.area && l.type === f.type && l.purpose === f.purpose) : [];
  const average = matches.reduce((s, l) => s + l.price, 0) / (matches.length || 1);
  const perMarla = (matches.reduce((s, l) => s + l.price, 0) / (matches.reduce((s, l) => s + l.sqft, 0) || 1)) * SQFT_PER_MARLA;
  const data = ACTIVITY[period];

  return (
    <>
      <PageHead title="Analytics & Market Insights" text="Understand platform activity, property listings, and market trends across different locations.">
        <span className="row">
          <span className="sample">Sample data</span>
          <select className="input input-auto" value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period">
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </span>
      </PageHead>
      <div className="grid grid-auto">
        <Stat label="Total users" value="24,892" />
        <Stat label="Total listings" value={listings.filter((l) => l.status !== 'draft').length.toLocaleString()} />
        <Stat label="Active listings" value={activeListings.length.toLocaleString()} />
        <Stat label="Total inquiries" value={inquiries.length} />
        <Stat label="Verified agents" value="1,284" />
      </div>
      <div className="cols cols-2-1">
        <section className="card card-pad"><h2>Registrations over time</h2><Chart type="bar" labels={data.labels} series={[{ name: 'Registrations', values: data.series[0] }]} /></section>
        <section className="card card-pad"><h2>Listings by purpose</h2><ShareList items={[['For Sale', sale], ['For Rent', 100 - sale]]} /></section>
      </div>
      <section className="card card-pad">
        <h2>Market summary</h2>
        <p className="muted small">Compare property prices across selected areas.</p>
        <div className="grid grid-4">
          <select className="input" value={f.city} aria-label="City" onChange={(e) => setF({ ...f, city: e.target.value, area: areas.find((a) => a.cityId === e.target.value)?.id })}>{CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select className="input" value={f.area} aria-label="Area" onChange={(e) => setF({ ...f, area: e.target.value })}>{areas.filter((a) => a.cityId === f.city).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          <select className="input" value={f.type} aria-label="Property type" onChange={(e) => setF({ ...f, type: e.target.value })}><option value="">Property type</option>{TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
          <select className="input" value={f.purpose} aria-label="Purpose" onChange={(e) => setF({ ...f, purpose: e.target.value })}><option value="">Purpose</option><option value="sale">For Sale</option><option value="rent">For Rent</option></select>
        </div>
        {!f.type || !f.purpose ? (
          <p className="empty muted">Select a property type and purpose. Price statistics need both for a meaningful comparison.</p>
        ) : !matches.length ? (
          <p className="empty muted">No active listings match this selection.</p>
        ) : (
          <div className="grid grid-auto">
            <Stat label="Listings" value={matches.length} />
            <Stat label="Average price" value={shortPrice(average)} />
            <Stat label="Lowest" value={shortPrice(Math.min(...matches.map((l) => l.price)))} />
            <Stat label="Highest" value={shortPrice(Math.max(...matches.map((l) => l.price)))} />
            <Stat label="Average per marla" value={shortPrice(perMarla)} />
          </div>
        )}
      </section>
    </>
  );
}
