import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Circle, Polygon, Polyline, CircleMarker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import Supercluster from 'supercluster';
import { Search, CircleDot, PenTool, RotateCcw, Bookmark, X, Scale, Plus, Minus, ChevronDown } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { CITIES, cityById } from '../../data/locations.js';
import { TYPES, UNITS, SQFT_PER_MARLA, BAND_COLORS, BAND_NAMES, bandOf, bandRanges, shortPrice, typeLabel } from '../../lib/format.js';
import { distanceKm, inPolygon } from '../../lib/geo.js';
import { Button, Segmented, Modal, Field, Empty, cx } from '../../components/ui.jsx';
import PropertyCard from '../../components/PropertyCard.jsx';

const TILES = {
  map: { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' },
  satellite: { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' },
};
const PAGE = 12;

const clusterIcon = (count, avg, color) => {
  const size = 46 + Math.min(26, Math.log10(count) * 14);
  return L.divIcon({
    className: 'pin-host',
    iconSize: [size, size],
    html: `<div class="pin" style="width:${size}px;height:${size}px;background:${color}"><b>${count}</b><small>${shortPrice(avg)}</small></div>`,
  });
};
const chipIcon = (price, color, active, focus) =>
  L.divIcon({
    className: 'pin-host',
    iconSize: [70, 26],
    html: `<div class="chip-pin${active ? ' active' : ''}${focus ? ' focus' : ''}"><i style="background:${color}"></i>${shortPrice(price)}</div>`,
  });

const stats = (list) => {
  if (!list.length) return null;
  const total = list.reduce((s, l) => s + l.price, 0);
  const sqft = list.reduce((s, l) => s + l.sqft, 0);
  return {
    count: list.length,
    avg: total / list.length,
    min: Math.min(...list.map((l) => l.price)),
    max: Math.max(...list.map((l) => l.price)),
    perMarla: (total / sqft) * SQFT_PER_MARLA,
  };
};

function Clusters({ listings, hovered, focusId, onView }) {
  const { config } = useStore();
  const map = useMap();
  const navigate = useNavigate();
  const [view, setView] = useState(null);

  const sync = useCallback(() => {
    const b = map.getBounds();
    const next = { bbox: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], zoom: Math.round(map.getZoom()) };
    setView(next);
    onView(next.bbox, next.zoom);
  }, [map, onView]);
  useMapEvents({ moveend: sync });
  useEffect(sync, [sync]);

  const index = useMemo(() => {
    // Sale and rent prices are not comparable, so each cluster keeps separate totals for both.
    const sc = new Supercluster({
      radius: config.radius,
      minPoints: config.minPoints,
      maxZoom: 15,
      map: (p) => ({ saleSum: p.purpose === 'sale' ? p.price : 0, saleN: p.purpose === 'sale' ? 1 : 0, rentSum: p.purpose === 'rent' ? p.price : 0, rentN: p.purpose === 'rent' ? 1 : 0 }),
      reduce: (acc, p) => {
        acc.saleSum += p.saleSum;
        acc.saleN += p.saleN;
        acc.rentSum += p.rentSum;
        acc.rentN += p.rentN;
      },
    });
    sc.load(listings.map((l) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [l.lng, l.lat] }, properties: { id: l.id, price: l.price, purpose: l.purpose } })));
    return sc;
  }, [listings, config.radius, config.minPoints]);

  if (!view) return null;
  return index.getClusters(view.bbox, view.zoom).map((f) => {
    const [lng, lat] = f.geometry.coordinates;
    const p = f.properties;
    if (p.cluster) {
      const purpose = p.saleN >= p.rentN ? 'sale' : 'rent';
      const avg = purpose === 'sale' ? p.saleSum / p.saleN : p.rentSum / p.rentN;
      return (
        <Marker
          key={`c${p.cluster_id}-${p.point_count}`}
          position={[lat, lng]}
          icon={clusterIcon(p.point_count, avg, BAND_COLORS[bandOf(avg, purpose, config.bands)])}
          title={`${p.point_count} properties, average ${shortPrice(avg)}`}
          eventHandlers={{ click: () => map.flyTo([lat, lng], Math.min(index.getClusterExpansionZoom(p.cluster_id), 17)) }}
        />
      );
    }
    return (
      <Marker
        key={p.id}
        position={[lat, lng]}
        icon={chipIcon(p.price, BAND_COLORS[bandOf(p.price, p.purpose, config.bands)], hovered === p.id, focusId === p.id)}
        zIndexOffset={focusId === p.id ? 2000 : hovered === p.id ? 1000 : 0}
        eventHandlers={{ click: () => navigate(`/property/${p.id}`) }}
      />
    );
  });
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([target.lat, target.lng], target.zoom, { duration: 0.8 });
  }, [map, target]);
  return null;
}

function ShapeEvents({ mode, onClick }) {
  const map = useMap();
  useEffect(() => {
    if (mode === 'draw') map.doubleClickZoom.disable();
    else map.doubleClickZoom.enable();
    map.getContainer().style.cursor = mode ? 'crosshair' : '';
  }, [map, mode]);
  useMapEvents({ click: (e) => mode && onClick([e.latlng.lat, e.latlng.lng]) });
  return null;
}

function Compare({ areas, listings, onClose }) {
  const [a, setA] = useState('dha6');
  const [b, setB] = useState('gulberg');
  const rows = [a, b].map((id) => stats(listings.filter((l) => l.areaId === id)));
  const money = (n) => `PKR ${shortPrice(n)}`;
  const pick = (value, set) => (
    <select className="input" value={value} onChange={(e) => set(e.target.value)}>
      {areas.map((x) => <option key={x.id} value={x.id}>{x.name}, {cityById(x.cityId).name}</option>)}
    </select>
  );
  return (
    <Modal title="Compare areas" onClose={onClose} wide>
      <p className="muted">Based on active demo listings matching your current filters.</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Measure</th><th>{pick(a, setA)}</th><th>{pick(b, setB)}</th></tr></thead>
          <tbody>
            {[['Properties', 'count', String], ['Average price', 'avg', money], ['Lowest price', 'min', money], ['Highest price', 'max', money], ['Average per marla', 'perMarla', money]].map(([label, key, fmt]) => (
              <tr key={key}>
                <td>{label}</td>
                {rows.map((r, i) => <td key={i}><strong>{r ? fmt(r[key]) : '—'}</strong></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

// A filter button that opens a small panel under it. `children` receives a function that closes the panel.
function Dropdown({ label, value, active, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className="dd" ref={ref}>
      <button type="button" className={cx('dd-btn', active && 'on')} aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}: {value} <ChevronDown size={14} />
      </button>
      {open && <div className="dd-pop">{children(() => setOpen(false))}</div>}
    </div>
  );
}

function OptionList({ options, value, onPick, close }) {
  return (
    <div className="dd-list">
      {options.map(([id, text]) => (
        <button key={id} type="button" className={cx(String(id) === String(value) && 'on')} onClick={() => { onPick(id); close(); }}>{text}</button>
      ))}
    </div>
  );
}

export default function Explore() {
  const { activeListings, areas, config, role, addSavedSearch, toast } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const f = {
    city: params.get('city') || 'lahore',
    area: params.get('area') || '',
    purpose: params.get('purpose') || '',
    type: params.get('type') || '',
    min: params.get('min') || '',
    max: params.get('max') || '',
    beds: params.get('beds') || '',
    unit: params.get('unit') || 'marla',
    minSize: params.get('minSize') || '',
    maxSize: params.get('maxSize') || '',
    focus: params.get('focus') || '',
  };
  const set = (changes) => {
    const next = { ...Object.fromEntries(params), ...changes };
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '')), { replace: true });
  };

  const city = cityById(f.city) ?? CITIES[0];
  const area = areas.find((a) => a.id === f.area && a.cityId === city.id);
  const focused = f.focus ? activeListings.find((l) => l.id === f.focus) : undefined;
  const place = area ? `${area.name}, ${city.name}` : city.name;
  const [query, setQuery] = useState(area?.name ?? '');
  const [shape, setShape] = useState(() => (params.get('radius') && area ? { mode: 'radius', center: [area.lat, area.lng], km: Number(params.get('radius')), label: `${area.name}, ${city.name}` } : null));
  const [bounds, setBounds] = useState(null);
  const [zoom, setZoom] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [sort, setSort] = useState('recommended');
  const [layer, setLayer] = useState('map');
  const [legend, setLegend] = useState(() => window.innerWidth > 760);
  const [compare, setCompare] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [map, setMap] = useState(null);
  const onView = useCallback((bbox, z) => {
    setBounds(bbox);
    setZoom(z);
  }, []);

  const target = useMemo(
    () => (focused ? { lat: focused.lat, lng: focused.lng, zoom: 16 } : area ? { lat: area.lat, lng: area.lng, zoom: 14 } : { lat: city.lat, lng: city.lng, zoom: 11 }),
    // Fly only when the chosen place or property changes, not when other filters do.
    [city.id, area?.id, focused?.id], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(() => setQuery(area?.name ?? ''), [area?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const sizeSqft = (v) => Number(v) * UNITS[f.unit].sqft;
  const filtered = useMemo(
    () =>
      activeListings.filter(
        (l) =>
          (!f.purpose || l.purpose === f.purpose) &&
          (!f.type || l.type === f.type) &&
          (!f.min || l.price >= Number(f.min)) &&
          (!f.max || l.price <= Number(f.max)) &&
          (!f.beds || l.beds >= Number(f.beds)) &&
          (!f.minSize || l.sqft >= sizeSqft(f.minSize) - 1) &&
          (!f.maxSize || l.sqft <= sizeSqft(f.maxSize) + 1),
      ),
    [activeListings, f.purpose, f.type, f.min, f.max, f.beds, f.minSize, f.maxSize, f.unit], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const shaped = useMemo(() => {
    if (shape?.mode === 'radius') return filtered.filter((l) => distanceKm(shape.center, [l.lat, l.lng]) <= shape.km);
    if (shape?.mode === 'draw' && shape.done) return filtered.filter((l) => inPolygon([l.lat, l.lng], shape.points));
    return filtered;
  }, [filtered, shape]);
  const visible = useMemo(() => {
    if (!bounds) return shaped;
    const [w, s, e, n] = bounds;
    return shaped.filter((l) => l.lng >= w && l.lng <= e && l.lat >= s && l.lat <= n);
  }, [shaped, bounds]);
  const sorted = useMemo(() => {
    const first = (list) => (focused ? [...list.filter((l) => l.id === focused.id), ...list.filter((l) => l.id !== focused.id)] : list);
    const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, popular: (a, b) => b.views - a.views }[sort];
    return first(by ? [...visible].sort(by) : visible);
  }, [visible, sort, focused]);
  // Averages only make sense for one purpose at a time (sale and rent prices are very different).
  const summary = f.purpose ? stats(visible) : null;
  useEffect(() => setShown(PAGE), [f.purpose, f.type, f.min, f.max, f.beds, f.minSize, f.maxSize, f.city, f.area, sort, shape]); // eslint-disable-line react-hooks/exhaustive-deps

  const search = (value) => {
    setQuery(value);
    const text = value.trim().toLowerCase();
    const hit = areas.find((a) => a.active && `${a.name}, ${cityById(a.cityId).name}`.toLowerCase() === text);
    if (hit) set({ city: hit.cityId, area: hit.id });
  };
  const submitSearch = (e) => {
    e.preventDefault();
    const text = query.trim().toLowerCase();
    if (!text) return set({ area: '' });
    const hit = areas.find((a) => a.active && a.name.toLowerCase().includes(text) && a.cityId === city.id) ?? areas.find((a) => a.active && `${a.name}, ${cityById(a.cityId).name}`.toLowerCase().includes(text));
    const hitCity = CITIES.find((c) => c.name.toLowerCase().startsWith(text));
    if (hitCity) set({ city: hitCity.id, area: '' });
    else if (hit) set({ city: hit.cityId, area: hit.id });
    else toast('No matching place in the demo data');
    return undefined;
  };

  const startRadius = () => {
    const c = map?.getCenter();
    const center = area ? [area.lat, area.lng] : c ? [c.lat, c.lng] : [city.lat, city.lng];
    setShape({ mode: 'radius', center, km: 5, label: area ? place : '' });
    map?.fitBounds(L.latLng(center).toBounds(5 * 2000), { padding: [40, 40] });
  };
  const startDraw = () => {
    setShape({ mode: 'draw', points: [], done: false });
    toast('Click the map to add corners, then press Finish');
  };
  const onMapClick = (point) =>
    setShape((s) => {
      if (s?.mode === 'radius') return { ...s, center: point, label: '' };
      if (s?.mode === 'draw' && !s.done) return { ...s, points: [...s.points, point] };
      return s;
    });
  const resetFilters = () => {
    const keep = { city: f.city, area: f.area };
    setParams(Object.fromEntries(Object.entries(keep).filter(([, v]) => v !== '')), { replace: true });
  };
  const save = () => {
    if (role === 'guest') {
      toast('Log in to save searches');
      navigate('/login');
      return;
    }
    addSavedSearch({
      name: `${f.type ? `${typeLabel(f.type)}s` : 'Properties'} in ${area?.name ?? city.name}`,
      kind: shape?.mode === 'radius' ? 'Radius search' : shape?.mode === 'draw' ? 'Drawn area' : 'Filtered search',
      summary: [city.name, f.purpose === 'rent' ? 'For rent' : f.purpose === 'sale' ? 'For sale' : 'Sale and rent', f.type && typeLabel(f.type), f.beds && `${f.beds}+ beds`, shape?.mode === 'radius' && `${shape.km} km radius`].filter(Boolean).join(' · '),
      query: params.toString(),
    });
    toast('Search saved with alerts on');
  };

  const prices = f.purpose === 'rent' ? [25e3, 5e4, 1e5, 2e5, 5e5, 1e6] : [5e6, 1e7, 2e7, 3e7, 5e7, 1e8, 2e8];
  const priceText = f.min || f.max ? `${f.min ? shortPrice(Number(f.min)) : 'Any'} – ${f.max ? shortPrice(Number(f.max)) : 'Any'}` : 'Any';
  const sizeText = f.minSize || f.maxSize ? `${f.minSize || 0} – ${f.maxSize || 'Any'} ${UNITS[f.unit].label}` : 'Any';
  const hasFilters = f.purpose || f.type || f.min || f.max || f.beds || f.minSize || f.maxSize;
  const subtitle =
    shape?.mode === 'radius'
      ? `Showing properties within ${shape.km} km of ${shape.label || 'the selected point'}`
      : shape?.mode === 'draw'
        ? shape.done ? 'Showing properties inside your drawn area' : 'Draw an area on the map to see properties inside it'
        : `Showing properties in view around ${place}`;
  const tiles = TILES[layer === 'satellite' ? 'satellite' : 'map'];

  return (
    <div className="explore">
      <section className="explore-map" aria-label="Property map">
        <MapContainer ref={setMap} center={[target.lat, target.lng]} zoom={target.zoom} zoomControl={false} className={cx('leaflet-fill', layer === 'clean' && 'clean')}>
          <TileLayer key={layer === 'satellite' ? 'satellite' : 'map'} attribution={tiles.attribution} url={tiles.url} />
          <FlyTo target={target} />
          <ShapeEvents mode={shape && !shape.done ? shape.mode : null} onClick={onMapClick} />
          {shape?.mode === 'radius' && (
            <>
              <Circle center={shape.center} radius={shape.km * 1000} pathOptions={{ color: '#2B62C9', weight: 2, fillColor: '#2B62C9', fillOpacity: 0.12 }} />
              <CircleMarker center={shape.center} radius={7} pathOptions={{ color: '#fff', weight: 3, fillColor: '#2B62C9', fillOpacity: 1 }} />
            </>
          )}
          {shape?.mode === 'draw' && (
            <>
              {shape.done ? <Polygon positions={shape.points} pathOptions={{ color: '#2B62C9', dashArray: '6 5', fillColor: '#2B62C9', fillOpacity: 0.12 }} /> : <Polyline positions={shape.points} pathOptions={{ color: '#2B62C9', dashArray: '6 5' }} />}
              {shape.points.map((p, i) => <CircleMarker key={i} center={p} radius={5} pathOptions={{ color: '#2B62C9', fillColor: '#fff', fillOpacity: 1 }} />)}
            </>
          )}
          <Clusters listings={shaped} hovered={hovered} focusId={focused?.id} onView={onView} />
        </MapContainer>

        <div className="map-top">
          <form className="map-search" onSubmit={submitSearch}>
            <Search size={16} />
            <input list="places" value={query} onChange={(e) => search(e.target.value)} placeholder="Search society (e.g. DHA Phase 5, F-7, Bahria Town...)" aria-label="Search location" />
            <datalist id="places">
              {areas.filter((a) => a.active).map((a) => <option key={a.id} value={`${a.name}, ${cityById(a.cityId).name}`} />)}
            </datalist>
            <select value={city.id} onChange={(e) => set({ city: e.target.value, area: '' })} aria-label="City">
              {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </form>
          <div className="map-actions">
            <button type="button" className={cx(shape?.mode === 'radius' && 'on')} onClick={startRadius}><CircleDot size={15} /> Radius Search</button>
            <button type="button" className={cx(shape?.mode === 'draw' && 'on')} onClick={startDraw}><PenTool size={15} /> Draw Area</button>
            <button type="button" onClick={() => setShape(null)}><RotateCcw size={15} /> Reset Area</button>
          </div>
          <div className="map-right">
            <Segmented options={[['map', 'Map'], ['clean', 'Clean'], ['satellite', 'Satellite']]} value={layer} onChange={setLayer} />
            <div className="zoom-btns">
              <button type="button" onClick={() => map?.zoomIn()} aria-label="Zoom in"><Plus size={16} /></button>
              <button type="button" onClick={() => map?.zoomOut()} aria-label="Zoom out"><Minus size={16} /></button>
            </div>
          </div>
        </div>

        {shape && (
          <div className="shape-chip">
            {shape.mode === 'radius' ? (
              <>
                <span><i className="dot" /> Radius: <b>{shape.km} km</b> ({shaped.length} {shaped.length === 1 ? 'listing' : 'listings'} inside)</span>
                <button type="button" className="link" onClick={() => setShape({ ...shape, adjust: !shape.adjust })} aria-expanded={!!shape.adjust}>Adjust</button>
                {shape.adjust && <input type="range" min="1" max="30" value={shape.km} onChange={(e) => setShape({ ...shape, km: Number(e.target.value) })} aria-label="Search radius in kilometres" />}
              </>
            ) : (
              <>
                <span><i className="dot" /> {shape.done ? <>Drawn area ({shaped.length} {shaped.length === 1 ? 'listing' : 'listings'} inside)</> : `${shape.points.length} corners placed`}</span>
                {!shape.done && <button type="button" className="link" disabled={shape.points.length < 3} onClick={() => setShape({ ...shape, done: true })}>Finish</button>}
              </>
            )}
            <button type="button" className="chip-x" onClick={() => setShape(null)} aria-label="Clear area"><X size={14} /></button>
          </div>
        )}

        <div className="legend">
          <div className="row between">
            <strong>PRICE BAND CLUSTERS</strong>
            <button type="button" className="link" onClick={() => setLegend(!legend)}>{legend ? 'Hide' : 'Show'}</button>
          </div>
          {legend && (
            <>
              {bandRanges(config.bands[f.purpose || 'sale']).map((range, i) => (
                <p key={range}><i style={{ background: BAND_COLORS[i] }} /><span>{BAND_NAMES[i]}</span><small>{range}</small></p>
              ))}
              {!f.purpose && <p className="legend-note">Sale prices shown. Pick Rent for monthly rent bands.</p>}
              <p className="legend-zoom"><code>Zoom: {zoom ?? '–'}</code><small>Zoom in to drill down</small></p>
            </>
          )}
        </div>
      </section>

      <section className="explore-results">
        <div className="results-head">
          <div>
            <h1>Properties in this Area <span className="count-pill">{sorted.length} {sorted.length === 1 ? 'listing' : 'listings'}</span></h1>
            <p className="muted">{subtitle}</p>
            {focused && (
              <p className="focus-note"><i /> Opened on map: <b>{focused.title}</b>, {focused.area}
                <button type="button" className="link" onClick={() => set({ focus: '' })}>Clear</button>
              </p>
            )}
            {summary && (
              <p className="area-line">
                Average <b>{shortPrice(summary.avg)}</b> · Range <b>{shortPrice(summary.min)} – {shortPrice(summary.max)}</b>
                {f.purpose === 'sale' && <> · <b>{shortPrice(summary.perMarla)}</b> per marla</>}
              </p>
            )}
          </div>
          <div className="results-actions">
            <button type="button" className="link" onClick={() => setCompare(true)}><Scale size={14} /> Compare areas</button>
            <label className="sort">Sort:
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                <option value="recommended">Recommended</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="popular">Most viewed</option>
              </select>
            </label>
            <Button size="sm" onClick={save}><Bookmark size={15} /> Save This Search</Button>
          </div>
        </div>

        <div className="filter-row">
          <div className="filter-main">
            <Segmented options={[['', 'All'], ['sale', 'Buy'], ['rent', 'Rent']]} value={f.purpose} onChange={(purpose) => set({ purpose, min: '', max: '' })} />
            <Dropdown label="Property Type" value={f.type ? typeLabel(f.type) : 'All'} active={!!f.type}>
              {(close) => <OptionList options={[['', 'All'], ...TYPES.map((t) => [t.id, t.label])]} value={f.type} onPick={(type) => set({ type })} close={close} />}
            </Dropdown>
            <Dropdown label="Price Range" value={priceText} active={!!(f.min || f.max)}>
              {() => (
                <div className="dd-form">
                  {!f.purpose && <p className="muted small">Choose Buy or Rent to set a price range.</p>}
                  <Field label="Minimum">
                    <select className="input" disabled={!f.purpose} value={f.min} onChange={(e) => set({ min: e.target.value })}>
                      <option value="">Any</option>
                      {prices.map((p) => <option key={p} value={p}>{shortPrice(p)}</option>)}
                    </select>
                  </Field>
                  <Field label="Maximum">
                    <select className="input" disabled={!f.purpose} value={f.max} onChange={(e) => set({ max: e.target.value })}>
                      <option value="">Any</option>
                      {prices.map((p) => <option key={p} value={p}>{shortPrice(p)}</option>)}
                    </select>
                  </Field>
                </div>
              )}
            </Dropdown>
            <Dropdown label="Bedrooms" value={f.beds ? `${f.beds}+` : 'Any'} active={!!f.beds}>
              {(close) => <OptionList options={[['', 'Any'], ...[1, 2, 3, 4, 5].map((n) => [n, `${n}+`])]} value={f.beds} onPick={(beds) => set({ beds })} close={close} />}
            </Dropdown>
            <Dropdown label="Property Size" value={sizeText} active={!!(f.minSize || f.maxSize)}>
              {() => (
                <div className="dd-form">
                  <Field label="Unit">
                    <select className="input" value={f.unit} onChange={(e) => set({ unit: e.target.value })}>
                      {Object.entries(UNITS).map(([id, u]) => <option key={id} value={id}>{u.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Minimum"><input className="input" type="number" min="0" value={f.minSize} onChange={(e) => set({ minSize: e.target.value })} placeholder="Any" /></Field>
                  <Field label="Maximum"><input className="input" type="number" min="0" value={f.maxSize} onChange={(e) => set({ maxSize: e.target.value })} placeholder="Any" /></Field>
                </div>
              )}
            </Dropdown>
          </div>
          <button type="button" className="link" onClick={resetFilters} disabled={!hasFilters}>Reset Filters</button>
        </div>

        {sorted.length ? (
          <>
            <div className="results-grid">
              {sorted.slice(0, shown).map((l) => <PropertyCard key={l.id} listing={l} grid active={l.id === focused?.id} onHover={setHovered} />)}
            </div>
            {sorted.length > shown && (
              <p className="center more">
                <Button variant="outline" onClick={() => setShown(shown + PAGE)}>Show more properties ({sorted.length - shown} more)</Button>
              </p>
            )}
          </>
        ) : (
          <Empty title="No properties here" text="Zoom out, move the map or relax the filters.">
            <Button variant="outline" size="sm" onClick={() => { setShape(null); resetFilters(); }}>Reset filters</Button>
          </Empty>
        )}
      </section>

      {compare && <Compare areas={areas.filter((a) => a.active)} listings={filtered} onClose={() => setCompare(false)} />}
    </div>
  );
}
