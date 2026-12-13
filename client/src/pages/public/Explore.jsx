import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Circle, Polygon, Polyline, CircleMarker, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import Supercluster from 'supercluster';
import { Search, SlidersHorizontal, CircleDot, PenTool, RotateCcw, Bookmark, X, Scale, List, Map as MapIcon } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { CITIES, cityById } from '../../data/locations.js';
import { TYPES, UNITS, SQFT_PER_MARLA, BAND_COLORS, BAND_NAMES, bandOf, bandRanges, shortPrice, typeLabel } from '../../lib/format.js';
import { distanceKm, inPolygon } from '../../lib/geo.js';
import { Button, Segmented, Modal, Field, Empty, cx } from '../../components/ui.jsx';
import PropertyCard from '../../components/PropertyCard.jsx';

const clusterIcon = (count, avg, color) => {
  const size = 46 + Math.min(26, Math.log10(count) * 14);
  return L.divIcon({
    className: 'pin-host',
    iconSize: [size, size],
    html: `<div class="pin" style="width:${size}px;height:${size}px;background:${color}"><b>${count}</b><small>${shortPrice(avg)}</small></div>`,
  });
};
const chipIcon = (price, color, active) =>
  L.divIcon({
    className: 'pin-host',
    iconSize: [70, 26],
    html: `<div class="chip-pin${active ? ' active' : ''}"><i style="background:${color}"></i>${shortPrice(price)}</div>`,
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

function Clusters({ listings, hovered, onBounds }) {
  const { config } = useStore();
  const map = useMap();
  const navigate = useNavigate();
  const [view, setView] = useState(null);

  const sync = useCallback(() => {
    const b = map.getBounds();
    const next = { bbox: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], zoom: Math.round(map.getZoom()) };
    setView(next);
    onBounds(next.bbox);
  }, [map, onBounds]);
  useMapEvents({ moveend: sync });
  useEffect(sync, [sync]);

  const index = useMemo(() => {
    const sc = new Supercluster({
      radius: config.radius,
      minPoints: config.minPoints,
      maxZoom: 15,
      map: (p) => ({ sum: p.price }),
      reduce: (acc, p) => {
        acc.sum += p.sum;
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
      const avg = p.sum / p.point_count;
      const purpose = listings[0]?.purpose ?? 'sale';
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
        icon={chipIcon(p.price, BAND_COLORS[bandOf(p.price, p.purpose, config.bands)], hovered === p.id)}
        zIndexOffset={hovered === p.id ? 1000 : 0}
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

export default function Explore() {
  const { activeListings, areas, config, role, addSavedSearch, toast } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const f = {
    city: params.get('city') || 'lahore',
    area: params.get('area') || '',
    purpose: params.get('purpose') || 'sale',
    type: params.get('type') || '',
    min: params.get('min') || '',
    max: params.get('max') || '',
    beds: params.get('beds') || '',
    unit: params.get('unit') || 'marla',
    minSize: params.get('minSize') || '',
    maxSize: params.get('maxSize') || '',
  };
  const set = (changes) => {
    const next = { ...Object.fromEntries(params), ...changes };
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '')), { replace: true });
  };

  const city = cityById(f.city) ?? CITIES[0];
  const area = areas.find((a) => a.id === f.area && a.cityId === city.id);
  const [query, setQuery] = useState(area?.name ?? '');
  const [panel, setPanel] = useState(false);
  const [shape, setShape] = useState(() => (params.get('radius') && area ? { mode: 'radius', center: [area.lat, area.lng], km: Number(params.get('radius')) } : null));
  const [bounds, setBounds] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [sort, setSort] = useState('recommended');
  const [clean, setClean] = useState(false);
  const [legend, setLegend] = useState(true);
  const [compare, setCompare] = useState(false);
  const [view, setView] = useState('map');
  const [map, setMap] = useState(null);

  const target = useMemo(
    () => (area ? { lat: area.lat, lng: area.lng, zoom: 14 } : { lat: city.lat, lng: city.lng, zoom: 11 }),
    // Fly only when the chosen place changes, not when other filters do.
    [city.id, area?.id], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(() => setQuery(area?.name ?? ''), [area?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setTimeout(() => map?.invalidateSize(), 100);
    return () => clearTimeout(t);
  }, [map, view]);

  const sizeSqft = (v) => Number(v) * UNITS[f.unit].sqft;
  const filtered = useMemo(
    () =>
      activeListings.filter(
        (l) =>
          l.purpose === f.purpose &&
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
    const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, popular: (a, b) => b.views - a.views }[sort];
    return by ? [...visible].sort(by) : visible;
  }, [visible, sort]);
  const summary = stats(visible);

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
    setShape({ mode: 'radius', center: c ? [c.lat, c.lng] : [city.lat, city.lng], km: 5 });
  };
  const startDraw = () => {
    setShape({ mode: 'draw', points: [], done: false });
    toast('Click the map to add corners, then press Finish');
  };
  const onMapClick = (point) =>
    setShape((s) => {
      if (s?.mode === 'radius') return { ...s, center: point };
      if (s?.mode === 'draw' && !s.done) return { ...s, points: [...s.points, point] };
      return s;
    });
  const reset = () => {
    setShape(null);
    setParams({ city: city.id, purpose: f.purpose }, { replace: true });
    setQuery('');
  };
  const save = () => {
    if (role === 'guest') {
      toast('Log in to save searches');
      navigate('/login');
      return;
    }
    const place = area?.name ?? city.name;
    addSavedSearch({
      name: `${f.type ? `${typeLabel(f.type)}s` : 'Properties'} in ${place}`,
      kind: shape?.mode === 'radius' ? 'Radius search' : shape?.mode === 'draw' ? 'Drawn area' : 'Filtered search',
      summary: [city.name, f.purpose === 'rent' ? 'For rent' : 'For sale', f.type && typeLabel(f.type), f.beds && `${f.beds}+ beds`, shape?.mode === 'radius' && `${shape.km} km radius`].filter(Boolean).join(' · '),
      query: params.toString(),
    });
    toast('Search saved with alerts on');
  };
  const prices = f.purpose === 'sale' ? [5e6, 1e7, 2e7, 3e7, 5e7, 1e8, 2e8] : [25e3, 5e4, 1e5, 2e5, 5e5, 1e6];
  const activeCount = [f.type, f.min, f.max, f.beds, f.minSize, f.maxSize].filter(Boolean).length;

  return (
    <div className={cx('explore', `show-${view}`)}>
      <div className="explore-bar">
        <form className="explore-search" onSubmit={submitSearch}>
          <Search size={16} />
          <input list="places" value={query} onChange={(e) => search(e.target.value)} placeholder="Search society (e.g. DHA Phase 5, F-7, Bahria…)" aria-label="Search location" />
          <datalist id="places">
            {areas.filter((a) => a.active).map((a) => <option key={a.id} value={`${a.name}, ${cityById(a.cityId).name}`} />)}
          </datalist>
        </form>
        <select className="input input-auto" value={city.id} onChange={(e) => set({ city: e.target.value, area: '' })} aria-label="City">
          {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Segmented options={[['sale', 'Buy'], ['rent', 'Rent']]} value={f.purpose} onChange={(purpose) => set({ purpose, min: '', max: '' })} />
        <Button variant="outline" size="sm" onClick={() => setPanel(!panel)} aria-expanded={panel}>
          <SlidersHorizontal size={15} /> Filters {activeCount > 0 && <span className="count-dot">{activeCount}</span>}
        </Button>
        <Button variant={shape?.mode === 'radius' ? 'primary' : 'outline'} size="sm" onClick={startRadius}><CircleDot size={15} /> Radius</Button>
        <Button variant={shape?.mode === 'draw' ? 'primary' : 'outline'} size="sm" onClick={startDraw}><PenTool size={15} /> Draw area</Button>
        <Button variant="outline" size="sm" onClick={() => setCompare(true)}><Scale size={15} /> Compare</Button>
        <Button variant="ghost" size="sm" onClick={reset}><RotateCcw size={15} /> Reset</Button>
      </div>

      {panel && (
        <div className="filter-panel">
          <Field label="Property type">
            <select className="input" value={f.type} onChange={(e) => set({ type: e.target.value })}>
              <option value="">All types</option>
              {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Min price">
            <select className="input" value={f.min} onChange={(e) => set({ min: e.target.value })}>
              <option value="">Any</option>
              {prices.map((p) => <option key={p} value={p}>{shortPrice(p)}</option>)}
            </select>
          </Field>
          <Field label="Max price">
            <select className="input" value={f.max} onChange={(e) => set({ max: e.target.value })}>
              <option value="">Any</option>
              {prices.map((p) => <option key={p} value={p}>{shortPrice(p)}</option>)}
            </select>
          </Field>
          <Field label="Bedrooms">
            <select className="input" value={f.beds} onChange={(e) => set({ beds: e.target.value })}>
              <option value="">Any</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </Field>
          <Field label="Size unit">
            <select className="input" value={f.unit} onChange={(e) => set({ unit: e.target.value })}>
              {Object.entries(UNITS).map(([id, u]) => <option key={id} value={id}>{u.label}</option>)}
            </select>
          </Field>
          <Field label="Min size">
            <input className="input" type="number" min="0" value={f.minSize} onChange={(e) => set({ minSize: e.target.value })} placeholder="Any" />
          </Field>
          <Field label="Max size">
            <input className="input" type="number" min="0" value={f.maxSize} onChange={(e) => set({ maxSize: e.target.value })} placeholder="Any" />
          </Field>
        </div>
      )}

      <div className="explore-body">
        <aside className="explore-list">
          <div className="explore-list-head">
            <span className="sample">Sample data</span>
            <h1>Properties in this area</h1>
            <p className="muted">{visible.length} {visible.length === 1 ? 'property' : 'properties'} in view · {area?.name ?? city.name}</p>
            {summary && (
              <dl className="area-stats">
                <div><dt>Average</dt><dd>{shortPrice(summary.avg)}</dd></div>
                <div><dt>Range</dt><dd>{shortPrice(summary.min)} – {shortPrice(summary.max)}</dd></div>
                <div><dt>Per marla</dt><dd>{shortPrice(summary.perMarla)}</dd></div>
              </dl>
            )}
            <div className="row between">
              <select className="input input-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                <option value="recommended">Recommended</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="popular">Most viewed</option>
              </select>
              <button type="button" className="link" onClick={save}><Bookmark size={14} /> Save this search</button>
            </div>
          </div>
          <div className="explore-cards">
            {sorted.slice(0, 30).map((l) => <PropertyCard key={l.id} listing={l} compact onHover={setHovered} />)}
            {sorted.length > 30 && <p className="muted center">Showing 30 of {sorted.length}. Zoom in to narrow the list.</p>}
            {!sorted.length && (
              <Empty title="No properties here" text="Zoom out, move the map or relax the filters.">
                <Button variant="outline" size="sm" onClick={reset}>Reset filters</Button>
              </Empty>
            )}
          </div>
        </aside>

        <div className="explore-map">
          <MapContainer ref={setMap} center={[target.lat, target.lng]} zoom={target.zoom} zoomControl={false} className={cx('leaflet-fill', clean && 'clean')}>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <ZoomControl position="bottomright" />
            <FlyTo target={target} />
            <ShapeEvents mode={shape && !shape.done ? shape.mode : null} onClick={onMapClick} />
            {shape?.mode === 'radius' && (
              <>
                <Circle center={shape.center} radius={shape.km * 1000} pathOptions={{ color: '#167C63', dashArray: '6 5', fillOpacity: 0.08 }} />
                <CircleMarker center={shape.center} radius={7} pathOptions={{ color: '#fff', weight: 3, fillColor: '#167C63', fillOpacity: 1 }} />
              </>
            )}
            {shape?.mode === 'draw' && (
              <>
                {shape.done ? <Polygon positions={shape.points} pathOptions={{ color: '#167C63', dashArray: '6 5', fillOpacity: 0.1 }} /> : <Polyline positions={shape.points} pathOptions={{ color: '#167C63', dashArray: '6 5' }} />}
                {shape.points.map((p, i) => <CircleMarker key={i} center={p} radius={5} pathOptions={{ color: '#167C63', fillColor: '#fff', fillOpacity: 1 }} />)}
              </>
            )}
            <Clusters listings={shaped} hovered={hovered} onBounds={setBounds} />
          </MapContainer>

          <div className="map-tools">
            <Segmented options={[['map', 'Map'], ['clean', 'Clean']]} value={clean ? 'clean' : 'map'} onChange={(v) => setClean(v === 'clean')} />
          </div>

          {shape && (
            <div className="shape-bar">
              {shape.mode === 'radius' ? (
                <>
                  <span>Radius <strong>{shape.km} km</strong> · {shaped.length} inside</span>
                  <input type="range" min="1" max="30" value={shape.km} onChange={(e) => setShape({ ...shape, km: Number(e.target.value) })} aria-label="Search radius in kilometres" />
                  <small>Click the map to move the centre</small>
                </>
              ) : (
                <>
                  <span>{shape.done ? <>Drawn area · <strong>{shaped.length} inside</strong></> : `${shape.points.length} corners placed`}</span>
                  {!shape.done && <Button size="sm" disabled={shape.points.length < 3} onClick={() => setShape({ ...shape, done: true })}>Finish</Button>}
                </>
              )}
              <button type="button" className="icon-btn" onClick={() => setShape(null)} aria-label="Clear area"><X size={16} /></button>
            </div>
          )}

          <div className="legend">
            <div className="row between">
              <strong>Price bands</strong>
              <button type="button" className="link" onClick={() => setLegend(!legend)}>{legend ? 'Hide' : 'Show'}</button>
            </div>
            {legend && bandRanges(config.bands[f.purpose]).map((range, i) => (
              <p key={range}><i style={{ background: BAND_COLORS[i] }} /><span>{BAND_NAMES[i]}</span><small>{range}</small></p>
            ))}
          </div>
        </div>
      </div>

      <button type="button" className="view-toggle" onClick={() => setView(view === 'map' ? 'list' : 'map')}>
        {view === 'map' ? <><List size={16} /> List ({visible.length})</> : <><MapIcon size={16} /> Map</>}
      </button>
      {compare && <Compare areas={areas.filter((a) => a.active)} listings={filtered} onClose={() => setCompare(false)} />}
    </div>
  );
}
