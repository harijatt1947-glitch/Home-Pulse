export const SQFT_PER_MARLA = 272.25;
export const UNITS = {
  marla: { label: 'Marla', sqft: SQFT_PER_MARLA },
  kanal: { label: 'Kanal', sqft: SQFT_PER_MARLA * 20 },
  sqft: { label: 'Sq Ft', sqft: 1 },
  sqyd: { label: 'Sq Yd', sqft: 9 },
};

const trim = (n, d = 2) => Number(n.toFixed(d)).toLocaleString('en-PK');

export const shortPrice = (n) => {
  if (n >= 1e7) return `${trim(n / 1e7)} Cr`;
  if (n >= 1e5) return `${trim(n / 1e5)} Lac`;
  if (n >= 1e3) return `${trim(n / 1e3, 0)}K`;
  return String(Math.round(n));
};

export const fullPrice = (n, purpose) => {
  const base = n >= 1e7 ? `PKR ${trim(n / 1e7)} Crore` : n >= 1e5 ? `PKR ${trim(n / 1e5)} Lakh` : `PKR ${Math.round(n).toLocaleString('en-PK')}`;
  return purpose === 'rent' ? `${base} / mo` : base;
};

export const sizeLabel = (sqft, type) => {
  if (type === 'apartment' || type === 'shop' || type === 'commercial') return `${Math.round(sqft).toLocaleString()} Sq Ft`;
  const marla = sqft / SQFT_PER_MARLA;
  if (marla >= 20) return `${trim(marla / 20, 1)} Kanal`;
  return `${trim(marla, 1)} Marla`;
};

export const convertSize = (sqft, unit) => `${trim(sqft / UNITS[unit].sqft, unit === 'kanal' ? 2 : unit === 'marla' ? 1 : 0)} ${UNITS[unit].label}`;

export const TYPES = [
  { id: 'house', label: 'House' },
  { id: 'apartment', label: 'Apartment' },
  { id: 'plot', label: 'Plot' },
  { id: 'shop', label: 'Shop' },
  { id: 'commercial', label: 'Commercial' },
];
export const typeLabel = (id) => TYPES.find((t) => t.id === id)?.label ?? id;
export const purposeLabel = (p) => (p === 'rent' ? 'For Rent' : 'For Sale');

export const BAND_COLORS = ['#0E9A6C', '#2B62C9', '#D08400', '#B02A6F'];
export const BAND_NAMES = ['Budget', 'Mid-Market', 'Premium', 'Ultra-Luxury'];

export const bandOf = (price, purpose, bands) => bands[purpose].filter((cut) => price >= cut).length;

export const bandRanges = (cuts) => [
  `Under ${shortPrice(cuts[0])}`,
  `${shortPrice(cuts[0])} – ${shortPrice(cuts[1])}`,
  `${shortPrice(cuts[1])} – ${shortPrice(cuts[2])}`,
  `Over ${shortPrice(cuts[2])}`,
];

export const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const nowStamp = () =>
  new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
