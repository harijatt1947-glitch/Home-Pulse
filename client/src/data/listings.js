import { AREAS, cityById } from './locations.js';
import { SQFT_PER_MARLA, typeLabel } from '../lib/format.js';

export const AGENTS = {
  ahmed: { id: 'ahmed', name: 'Ahmed Khan', agency: 'Northline Property Consultants', since: 2023 },
  sara: { id: 'sara', name: 'Sara Siddiqui', agency: 'Urban Keys', since: 2024 },
  tariq: { id: 'tariq', name: 'Tariq Mehmood', agency: 'Prime Estate', since: 2022 },
};

const PHOTOS = {
  house: ['house-modern', 'house-courtyard', 'house-terrace', 'villa-evening', 'villa-garden', 'villa-night', 'villa-palms', 'villa-drive', 'villa-daylight'],
  apartment: ['building-arcade', 'interior-lounge', 'building-angle'],
  plot: ['city-gulberg', 'city-sunset', 'house-hills'],
  shop: ['building-arcade', 'building-angle'],
  commercial: ['building-arcade', 'building-angle'],
};
const img = (n) => `/images/${n}.jpg`;

export const AMENITIES = ['Parking', 'Servant room', 'Electricity backup', 'Corner property', 'Park facing', 'Security'];

const featured = [
  {
    id: 'HP-00128', title: 'Modern Family House', type: 'house', purpose: 'sale', price: 48000000, areaId: 'dha6',
    sqft: 10 * SQFT_PER_MARLA, beds: 5, baths: 5, floors: 2, parking: 2, furnishing: 'Semi-furnished', ownerId: 'ahmed',
    photos: ['house-modern', 'villa-evening', 'villa-daylight', 'interior-lounge'].map(img), views: 486,
    description: 'Designed for comfortable family living, this contemporary home balances refined finishes with practical spaces. Natural light moves through generous living areas, while the quiet courtyard creates a private place to unwind.\n\nThe home includes five en-suite bedrooms, a modern kitchen, a separate family lounge and secure parking. This is demo listing content for presentation.',
  },
  {
    id: 'HP-00129', title: 'Contemporary Apartment', type: 'apartment', purpose: 'sale', price: 22000000, areaId: 'gulberg',
    sqft: 1800, beds: 3, baths: 3, floors: 1, parking: 1, furnishing: 'Unfurnished', ownerId: 'ahmed',
    photos: ['building-arcade', 'interior-lounge', 'building-angle'].map(img), views: 214,
  },
  {
    id: 'HP-00130', title: 'Calm Courtyard Residence', type: 'house', purpose: 'sale', price: 61000000, areaId: 'f8',
    sqft: 12 * SQFT_PER_MARLA, beds: 4, baths: 5, floors: 2, parking: 2, furnishing: 'Unfurnished', ownerId: 'ahmed',
    photos: ['house-courtyard', 'villa-garden', 'interior-lounge'].map(img), views: 168,
  },
  {
    id: 'HP-00131', title: 'Park-facing Family Home', type: 'house', purpose: 'rent', price: 185000, areaId: 'bahria-rwp',
    sqft: 10 * SQFT_PER_MARLA, beds: 4, baths: 4, floors: 2, parking: 1, furnishing: 'Semi-furnished', ownerId: 'ahmed',
    photos: ['house-terrace', 'villa-palms'].map(img), views: 126,
  },
  {
    id: 'HP-00132', title: '1 Kanal Contemporary Villa', type: 'house', purpose: 'sale', price: 115000000, areaId: 'f7',
    sqft: 20 * SQFT_PER_MARLA, beds: 5, baths: 6, floors: 2, parking: 3, furnishing: 'Furnished', ownerId: 'sara',
    photos: ['villa-night', 'villa-drive', 'interior-lounge'].map(img), views: 302,
  },
  {
    id: 'HP-00133', title: 'Sunlit 3-Bed Penthouse', type: 'apartment', purpose: 'rent', price: 480000, areaId: 'f10',
    sqft: 2650, beds: 3, baths: 3, floors: 1, parking: 2, furnishing: 'Furnished', ownerId: 'tariq',
    photos: ['villa-palms', 'interior-lounge'].map(img), views: 97,
  },
];

// Small seeded generator so every visitor sees the same demo data.
const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const generate = () => {
  const rnd = seeded(20261207);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const out = [];
  let n = 1000;
  for (const a of AREAS) {
    for (let i = 0; i < a.count; i++) {
      const type = pick(['house', 'house', 'house', 'apartment', 'apartment', 'plot', 'shop', 'commercial']);
      const purpose = type !== 'plot' && rnd() < 0.3 ? 'rent' : 'sale';
      const marla = type === 'apartment' || type === 'shop' ? 2 + rnd() * 7 : pick([3, 5, 5, 7, 10, 10, 20, 40]);
      const sqft = Math.round(marla * SQFT_PER_MARLA);
      const premium = type === 'commercial' || type === 'shop' ? 1.4 : type === 'plot' ? 0.65 : type === 'apartment' ? 0.8 : 1;
      const sale = marla * a.rate * premium * (0.8 + rnd() * 0.45);
      const price = purpose === 'sale' ? Math.round(sale / 1e5) * 1e5 : Math.round((sale * 0.0035) / 1e3) * 1e3;
      const beds = type === 'house' ? Math.min(7, Math.max(2, Math.round(marla / 3) + Math.floor(rnd() * 2))) : type === 'apartment' ? 1 + Math.floor(rnd() * 3) : null;
      const noun = type === 'plot' ? 'Residential Plot' : typeLabel(type) === 'Commercial' ? 'Commercial Unit' : typeLabel(type);
      const photos = [pick(PHOTOS[type]), pick(PHOTOS[type]), 'interior-lounge'];
      out.push({
        id: `HP-${String(++n).padStart(5, '0')}`,
        title: `${beds ? `${beds}-Bed ` : ''}${noun} in ${a.name}`,
        type, purpose, price, areaId: a.id, sqft, beds,
        baths: beds ? Math.max(1, beds - (rnd() < 0.4 ? 1 : 0)) : null,
        floors: type === 'house' ? 1 + Math.floor(rnd() * 2) : 1,
        parking: type === 'plot' ? 0 : 1 + Math.floor(rnd() * 2),
        furnishing: pick(['Unfurnished', 'Unfurnished', 'Semi-furnished', 'Furnished']),
        ownerId: pick(['sara', 'tariq']),
        photos: [...new Set(type === 'plot' ? photos.slice(0, 2) : photos)].map(img),
        views: Math.floor(rnd() * 320),
        lat: a.lat + (rnd() - 0.5) * 0.022,
        lng: a.lng + (rnd() - 0.5) * 0.026,
      });
    }
  }
  return out;
};

const complete = (l, i) => {
  const a = AREAS.find((x) => x.id === l.areaId);
  const city = cityById(a.cityId);
  return {
    status: 'active',
    negotiable: false,
    amenities: ['Parking', 'Security', 'Electricity backup'],
    description: `A well-kept ${typeLabel(l.type).toLowerCase()} in ${a.name}, ${city.name}, close to daily amenities and main roads. This is demo listing content for presentation.`,
    lat: a.lat + (i % 3) * 0.002 - 0.002,
    lng: a.lng + (i % 4) * 0.002 - 0.003,
    area: a.name,
    cityId: city.id,
    city: city.name,
    submitted: '26 Jun',
    expires: '12 Feb 2027',
    inquiries: 0,
    ...l,
  };
};

// The agent's own listings in other states, so every tab has something to show.
const workInProgress = [
  { id: 'HP-00140', title: 'Canal View Residence', type: 'house', purpose: 'sale', price: 68000000, areaId: 'dha6', sqft: 10 * SQFT_PER_MARLA, beds: 5, baths: 5, ownerId: 'ahmed', status: 'pending', photos: [img('villa-garden'), img('interior-lounge')], views: 0, expires: '—' },
  { id: 'HP-00141', title: 'Furnished Studio Apartment', type: 'apartment', purpose: 'rent', price: 85000, areaId: 'gulberg', sqft: 650, beds: 1, baths: 1, ownerId: 'sara', status: 'pending', photos: [img('interior-lounge')], views: 0, expires: '—' },
  { id: 'HP-00142', title: 'Garden Street House', type: 'house', purpose: 'sale', price: 39000000, areaId: 'johar', sqft: 10 * SQFT_PER_MARLA, beds: 4, baths: 4, ownerId: 'ahmed', status: 'draft', photos: [img('house-hills')], views: 0, expires: '—' },
  { id: 'HP-00143', title: 'Corner House with Lawn', type: 'house', purpose: 'sale', price: 125000000, areaId: 'f10', sqft: 20 * SQFT_PER_MARLA, beds: 6, baths: 6, ownerId: 'ahmed', status: 'rejected', reason: 'Photos do not match the described property.', photos: [img('house-heritage')], views: 0, expires: '—' },
  { id: 'HP-00144', title: 'Boulevard Corner Shop', type: 'shop', purpose: 'rent', price: 160000, areaId: 'dha5', sqft: 900, ownerId: 'ahmed', status: 'expired', photos: [img('building-arcade')], views: 88, expires: '2 Nov 2026' },
  { id: 'HP-00145', title: '5 Marla Townhouse', type: 'house', purpose: 'sale', price: 17500000, areaId: 'bahria-lhr', sqft: 5 * SQFT_PER_MARLA, beds: 3, baths: 3, ownerId: 'ahmed', status: 'sold', photos: [img('villa-drive')], views: 241, expires: '—' },
];

export const SEED_LISTINGS = [
  ...featured.map((l) => ({ ...l, inquiries: l.id === 'HP-00128' ? 12 : 3 })),
  ...workInProgress,
  ...generate(),
].map(complete);
