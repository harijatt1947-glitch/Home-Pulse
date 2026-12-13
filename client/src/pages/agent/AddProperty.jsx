import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Upload, X, Sparkles, LocateFixed } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { CITIES, cityById } from '../../data/locations.js';
import { AMENITIES } from '../../data/listings.js';
import { TYPES, UNITS, fullPrice, purposeLabel, sizeLabel, typeLabel, today } from '../../lib/format.js';
import { Button, Field, Modal, Segmented, cx } from '../../components/ui.jsx';
import PinMap from '../../components/PinMap.jsx';

const STEPS = ['Basic Information', 'Property Details', 'Pricing', 'Location on Map', 'Photos', 'Description', 'Review & Publish'];
const SAMPLE_PHOTOS = ['/images/house-modern.jpg', '/images/house-courtyard.jpg', '/images/interior-lounge.jpg'];
const MAX_PHOTOS = 10;

// Shrink photos in the browser so they fit in demo storage. Nothing is uploaded.
const shrink = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 640 / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('not an image'));
    };
    img.src = url;
  });

const fromListing = (l) => {
  const unit = ['apartment', 'shop', 'commercial'].includes(l.type) ? 'sqft' : 'marla';
  return {
    title: l.title, purpose: l.purpose, type: l.type, cityId: l.cityId, areaId: l.areaId, block: l.block ?? '',
    size: String(Number((l.sqft / UNITS[unit].sqft).toFixed(2))), unit,
    beds: l.beds ?? 3, baths: l.baths ?? 3, floors: l.floors ?? 1, furnishing: l.furnishing ?? 'Unfurnished', amenities: l.amenities,
    price: String(l.price), negotiable: l.negotiable, lat: l.lat, lng: l.lng, photos: l.photos, description: l.description, aiGenerated: Boolean(l.aiGenerated),
  };
};

const BLANK = {
  title: '', purpose: 'sale', type: 'house', cityId: 'lahore', areaId: 'dha6', block: '', size: '10', unit: 'marla',
  beds: 4, baths: 4, floors: 2, furnishing: 'Unfurnished', amenities: [], price: '', negotiable: false, lat: null, lng: null, photos: [], description: '', aiGenerated: false,
};

export default function AddProperty() {
  const [params] = useSearchParams();
  // Remount when switching between "new" and "edit".
  return <Wizard key={params.get('edit') ?? 'new'} editId={params.get('edit')} />;
}

function Wizard({ editId }) {
  const { listingById, listings, areas, addListing, updateListing, toast } = useStore();
  const navigate = useNavigate();
  const editing = editId ? listingById(editId) : null;
  const [form, setForm] = useState(() => (editing?.ownerId === 'ahmed' ? fromListing(editing) : BLANK));
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [duplicate, setDuplicate] = useState(null);
  const [done, setDone] = useState(false);

  const set = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    setError('');
  };
  const field = (k) => (e) => set({ [k]: e.target.value });
  const area = areas.find((a) => a.id === form.areaId) ?? areas[0];
  const city = cityById(form.cityId);
  const sqft = Number(form.size) * UNITS[form.unit].sqft;
  const lat = form.lat ?? area.lat;
  const lng = form.lng ?? area.lng;
  const rooms = form.type === 'house' || form.type === 'apartment';

  const problem = (s) => {
    if (s === 0 && form.title.trim().length < 5) return 'Enter a listing title of at least 5 characters.';
    if (s === 1 && !(sqft > 0)) return 'Enter the property size.';
    if (s === 2 && !(Number(form.price) > 0)) return 'Enter the asking price in PKR.';
    if (s === 4 && !form.photos.length) return 'Add at least one photo.';
    if (s === 5 && form.description.trim().length < 20) return 'Write a description of at least 20 characters.';
    return '';
  };

  const build = (status) => ({
    title: form.title.trim() || 'Untitled draft',
    purpose: form.purpose, type: form.type, cityId: city.id, city: city.name, areaId: area.id, area: area.name, block: form.block,
    sqft: Math.round(sqft) || 0, beds: rooms ? Number(form.beds) : null, baths: rooms ? Number(form.baths) : null,
    floors: Number(form.floors), parking: form.amenities.includes('Parking') ? 2 : 0, furnishing: form.furnishing, amenities: form.amenities,
    price: Number(form.price) || 0, negotiable: form.negotiable, lat, lng,
    photos: form.photos.length ? form.photos : ['/images/house-hills.jpg'],
    description: form.description, aiGenerated: form.aiGenerated, status, reason: '', submitted: today(), expires: '—',
  });

  const store = (status) => {
    if (editing) {
      updateListing(editing.id, build(status));
      return editing.id;
    }
    const id = `HP-${Date.now().toString().slice(-6)}`;
    addListing({ id, ownerId: 'ahmed', views: 0, inquiries: 0, ...build(status) });
    return id;
  };

  const saveDraft = () => {
    store('draft');
    toast('Saved as draft');
    navigate('/agent/listings');
  };

  const publish = () => {
    store('pending');
    setDuplicate(null);
    setDone(true);
  };

  const submit = () => {
    const firstBad = STEPS.findIndex((_, i) => problem(i));
    if (firstBad >= 0) {
      setStep(firstBad);
      setError(problem(firstBad));
      return;
    }
    const match = listings.find(
      (l) => l.id !== editing?.id && (l.status === 'active' || (l.status === 'pending' && l.ownerId === 'ahmed')) && l.areaId === area.id && l.type === form.type && l.purpose === form.purpose &&
        Math.abs(l.price - Number(form.price)) / l.price < 0.03 && Math.abs(l.sqft - sqft) / l.sqft < 0.03,
    );
    if (match) setDuplicate(match);
    else publish();
  };

  const next = () => {
    const message = problem(step);
    if (message) return setError(message);
    setError('');
    setStep(step + 1);
    return undefined;
  };

  const addPhotos = async (files) => {
    const chosen = [...files].slice(0, MAX_PHOTOS - form.photos.length);
    const tooBig = chosen.filter((f) => f.size > 10 * 1024 * 1024);
    setBusy(true);
    const results = await Promise.allSettled(chosen.filter((f) => !tooBig.includes(f)).map(shrink));
    const urls = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
    setForm((f) => ({ ...f, photos: [...f.photos, ...urls] }));
    setBusy(false);
    setError(tooBig.length ? 'Some files were larger than 10 MB and were skipped.' : results.some((r) => r.status === 'rejected') ? 'Some files could not be read as images.' : '');
  };

  const generate = () => {
    setBusy(true);
    setTimeout(() => {
      const bits = [
        `This ${sizeLabel(sqft, form.type).toLowerCase()} ${typeLabel(form.type).toLowerCase()} is available ${form.purpose === 'rent' ? 'for rent' : 'for sale'} in ${area.name}, ${city.name}.`,
        rooms ? `It offers ${form.beds} bedrooms and ${form.baths} bathrooms across ${form.floors} floor${form.floors > 1 ? 's' : ''}, ${form.furnishing.toLowerCase()}.` : '',
        form.amenities.length ? `Highlights include ${form.amenities.join(', ').toLowerCase()}.` : '',
        `The asking price is ${fullPrice(Number(form.price) || 0, form.purpose)}${form.negotiable ? ' and is negotiable' : ''}. Contact us to arrange a visit.`,
      ];
      set({ description: bits.filter(Boolean).join(' '), aiGenerated: true });
      setBusy(false);
    }, 900);
  };

  if (done) {
    return (
      <div className="card card-pad center success-card">
        <span className="dialog-icon"><Check size={22} /></span>
        <p className="eyebrow">Pending review</p>
        <h2>Submitted for review</h2>
        <p className="muted">Your listing is now in the review queue. You’ll receive a notification when its status changes.</p>
        <div className="row center-row wrap">
          <Button to="/agent/listings">View My Listings</Button>
          <Button variant="outline" onClick={() => { setDone(false); setStep(0); setForm(BLANK); navigate('/agent/add'); }}>Add Another</Button>
        </div>
        <p className="small muted">Demo: switch to the <Link to="/admin/listings" className="link">admin panel</Link> to approve it.</p>
      </div>
    );
  }

  const review = [
    ['Basic information', `${form.title || '—'} · ${purposeLabel(form.purpose)} · ${typeLabel(form.type)}`, 0],
    ['Property details', [sizeLabel(sqft, form.type), rooms && `${form.beds} Beds`, rooms && `${form.baths} Baths`].filter(Boolean).join(' · '), 1],
    ['Pricing', `${fullPrice(Number(form.price) || 0, form.purpose)}${form.negotiable ? ' · Negotiable' : ''}`, 2],
    ['Location', [form.block, area.name, city.name].filter(Boolean).join(', '), 3],
    ['Photos', `${form.photos.length} photo${form.photos.length === 1 ? '' : 's'}`, 4],
    ['Description', form.description ? `${form.description.slice(0, 90)}…` : '—', 5],
  ];

  return (
    <div className="wizard">
      <ol className="card wizard-steps">
        <li className="side-title">Listing progress</li>
        {STEPS.map((s, i) => (
          <li key={s} className={cx(i === step && 'on', i < step && 'done')}>
            <button type="button" disabled={i > step} onClick={() => setStep(i)}><b>{i < step ? <Check size={12} /> : i + 1}</b>{s}</button>
          </li>
        ))}
      </ol>

      <div className="card card-pad stack">
        <div className="card-head">
          <div><p className="eyebrow">Step {step + 1} of 7</p><h2>{STEPS[step]}</h2></div>
        </div>

        {step === 0 && (
          <>
            <Field label="Listing title"><input className="input" value={form.title} onChange={field('title')} placeholder="e.g. Modern family house near park" /></Field>
            <div className="field"><span className="field-label">Purpose</span><Segmented className="segmented-wide" options={[['sale', 'For Sale'], ['rent', 'For Rent']]} value={form.purpose} onChange={(purpose) => set({ purpose })} /></div>
            <div className="field">
              <span className="field-label">Property type</span>
              <div className="chips">{TYPES.map((t) => <button key={t.id} type="button" className={cx('chip', form.type === t.id && 'on')} onClick={() => set({ type: t.id, unit: ['apartment', 'shop', 'commercial'].includes(t.id) ? 'sqft' : 'marla', size: ['apartment', 'shop', 'commercial'].includes(t.id) ? '1200' : '10' })}>{t.label}</button>)}</div>
            </div>
            <div className="grid grid-2">
              <Field label="City">
                <select className="input" value={form.cityId} onChange={(e) => set({ cityId: e.target.value, areaId: areas.find((a) => a.cityId === e.target.value && a.active)?.id, lat: null, lng: null })}>
                  {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Area / Society">
                <select className="input" value={form.areaId} onChange={(e) => set({ areaId: e.target.value, lat: null, lng: null })}>
                  {areas.filter((a) => a.cityId === form.cityId && a.active).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Block"><input className="input" value={form.block} onChange={field('block')} placeholder="Block or sector (optional)" /></Field>
          </>
        )}

        {step === 1 && (
          <>
            <div className="grid grid-2">
              <Field label="Size"><input className="input" type="number" min="0" value={form.size} onChange={field('size')} /></Field>
              <Field label="Unit"><select className="input" value={form.unit} onChange={field('unit')}>{Object.entries(UNITS).map(([id, u]) => <option key={id} value={id}>{u.label}</option>)}</select></Field>
              {rooms && (
                <>
                  <Field label="Bedrooms"><select className="input" value={form.beds} onChange={field('beds')}>{[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n}>{n}</option>)}</select></Field>
                  <Field label="Bathrooms"><select className="input" value={form.baths} onChange={field('baths')}>{[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n}>{n}</option>)}</select></Field>
                </>
              )}
              {form.type !== 'plot' && (
                <>
                  <Field label="Floors"><select className="input" value={form.floors} onChange={field('floors')}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></Field>
                  <Field label="Furnishing"><select className="input" value={form.furnishing} onChange={field('furnishing')}>{['Unfurnished', 'Semi-furnished', 'Furnished'].map((n) => <option key={n}>{n}</option>)}</select></Field>
                </>
              )}
            </div>
            <div className="field">
              <span className="field-label">Amenities</span>
              <div className="chips">
                {AMENITIES.map((a) => {
                  const on = form.amenities.includes(a);
                  return <button key={a} type="button" aria-pressed={on} className={cx('chip', on && 'on')} onClick={() => set({ amenities: on ? form.amenities.filter((x) => x !== a) : [...form.amenities, a] })}>{on ? '✓' : '+'} {a}</button>;
                })}
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <Field label={form.purpose === 'rent' ? 'Monthly rent in PKR' : 'Asking price in PKR'} hint={Number(form.price) > 0 ? fullPrice(Number(form.price), form.purpose) : undefined}>
              <input className="input" type="number" min="0" value={form.price} onChange={field('price')} placeholder={form.purpose === 'rent' ? '85000' : '48000000'} />
            </Field>
            <label className="check"><input type="checkbox" checked={form.negotiable} onChange={(e) => set({ negotiable: e.target.checked })} /> Price is negotiable</label>
          </>
        )}

        {step === 3 && (
          <>
            <p className="muted">Click the map or drag the pin to set the exact position.</p>
            <PinMap lat={lat} lng={lng} height={340} onMove={(la, ln) => set({ lat: la, lng: ln })} />
            <div className="row between wrap">
              <span className="small"><strong>{area.name}, {city.name}</strong> · {lat.toFixed(5)}, {lng.toFixed(5)}</span>
              <button type="button" className="link" onClick={() => navigator.geolocation?.getCurrentPosition((p) => set({ lat: p.coords.latitude, lng: p.coords.longitude }), () => setError('Location access was not allowed.'))}>
                <LocateFixed size={14} /> Use current location
              </button>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <label className="dropzone dropzone-lg" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addPhotos(e.dataTransfer.files); }}>
              <Upload size={24} />
              <strong>{busy ? 'Preparing photos…' : 'Drop property photos here'}</strong>
              <small>1–{MAX_PHOTOS} JPG or PNG images, up to 10 MB each. They stay in this browser.</small>
              <span className="btn btn-outline btn-sm">Choose photos</span>
              <input type="file" accept="image/jpeg,image/png" multiple onChange={(e) => addPhotos(e.target.files)} />
            </label>
            <button type="button" className="link" onClick={() => set({ photos: [...new Set([...form.photos, ...SAMPLE_PHOTOS])].slice(0, MAX_PHOTOS) })}>Use sample photos</button>
            <div className="thumbs">
              {form.photos.map((p, i) => (
                <figure key={p}>
                  <img src={p} alt={`Upload ${i + 1}`} />
                  {i === 0 ? <figcaption>Cover</figcaption> : <button type="button" className="thumb-cover" onClick={() => set({ photos: [p, ...form.photos.filter((x) => x !== p)] })}>Set cover</button>}
                  <button type="button" className="thumb-remove" onClick={() => set({ photos: form.photos.filter((x) => x !== p) })} aria-label="Remove photo"><X size={13} /></button>
                </figure>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <div className="row between wrap">
              <div><strong>Property description</strong><p className="muted small">Generate a draft using only the property details you entered.</p></div>
              <Button variant="outline" onClick={generate} disabled={busy}><Sparkles size={15} /> {busy ? 'Writing…' : 'Generate with AI'}</Button>
            </div>
            {form.aiGenerated && <p className="notice notice-amber"><span><strong>AI-generated draft.</strong> Review and edit it before publishing. (This demo builds the text from your details.)</span></p>}
            <Field label="Description"><textarea className="input" rows={8} value={form.description} onChange={field('description')} placeholder="Describe the property, its layout, condition and nearby places." /></Field>
          </>
        )}

        {step === 6 && (
          <>
            {form.photos[0] && <img className="review-photo" src={form.photos[0]} alt="Cover" />}
            {review.map(([label, value, target]) => (
              <div key={label} className="review-row">
                <span><small>{label}</small><strong>{value}</strong></span>
                <button type="button" className="link" onClick={() => setStep(target)}>Edit</button>
              </div>
            ))}
          </>
        )}

        {error && <p className="notice notice-red" role="alert">{error}</p>}
        <div className="row between wizard-foot">
          <button type="button" className="link" onClick={saveDraft}>Save as Draft</button>
          <div className="row">
            {step > 0 && <Button variant="outline" onClick={() => { setError(''); setStep(step - 1); }}>Back</Button>}
            {step < 6 ? <Button onClick={next} disabled={busy}>Next</Button> : <Button onClick={submit}>Submit for Review</Button>}
          </div>
        </div>
      </div>

      {duplicate && (
        <Modal title="A similar listing already exists." onClose={() => setDuplicate(null)}>
          <p className="muted">We found a listing with a similar location, property type and price: “{duplicate.title}” ({duplicate.id}). Review it before creating a possible duplicate.</p>
          <div className="row end wrap">
            <Button to={`/property/${duplicate.id}`} variant="outline" target="_blank">Review listing</Button>
            <Button onClick={publish}>Continue anyway</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
