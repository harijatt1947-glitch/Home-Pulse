// Demo reference data. Rates (PKR per marla) are invented to give the map a believable spread.
export const CITIES = [
  { id: 'lahore', name: 'Lahore', province: 'Punjab', lat: 31.4904, lng: 74.3587, image: '/images/house-modern.jpg' },
  { id: 'islamabad', name: 'Islamabad', province: 'Islamabad Capital Territory', lat: 33.6844, lng: 73.0479, image: '/images/house-courtyard.jpg' },
  { id: 'karachi', name: 'Karachi', province: 'Sindh', lat: 24.8607, lng: 67.0511, image: '/images/house-terrace.jpg' },
  { id: 'rawalpindi', name: 'Rawalpindi', province: 'Punjab', lat: 33.5651, lng: 73.0169, image: '/images/house-arches.jpg' },
  { id: 'faisalabad', name: 'Faisalabad', province: 'Punjab', lat: 31.4187, lng: 73.0791, image: '/images/house-heritage.jpg' },
  { id: 'multan', name: 'Multan', province: 'Punjab', lat: 30.1978, lng: 71.4697, image: '/images/building-angle.jpg' },
];

const area = (id, cityId, name, kind, lat, lng, rate, count) => ({ id, cityId, name, kind, lat, lng, rate, count, active: true });

export const AREAS = [
  area('dha6', 'lahore', 'DHA Phase 6', 'society', 31.4710, 74.4580, 4800000, 128),
  area('dha5', 'lahore', 'DHA Phase 5', 'society', 31.4630, 74.4080, 4300000, 70),
  area('gulberg', 'lahore', 'Gulberg III', 'area', 31.5100, 74.3430, 6200000, 46),
  area('bahria-lhr', 'lahore', 'Bahria Town', 'society', 31.3690, 74.1840, 1500000, 80),
  area('johar', 'lahore', 'Johar Town', 'area', 31.4690, 74.2720, 2300000, 55),
  area('f7', 'islamabad', 'F-7', 'area', 33.7215, 73.0570, 11000000, 34),
  area('f8', 'islamabad', 'F-8', 'area', 33.7100, 73.0380, 6100000, 36),
  area('f10', 'islamabad', 'F-10', 'area', 33.6950, 73.0120, 5200000, 40),
  area('dha2-isb', 'islamabad', 'DHA Phase 2', 'society', 33.5330, 73.1550, 1900000, 38),
  area('dha6-khi', 'karachi', 'DHA Phase 6', 'society', 24.8100, 67.0650, 4600000, 60),
  area('gulshan', 'karachi', 'Gulshan-e-Iqbal', 'area', 24.9210, 67.0920, 2400000, 55),
  area('clifton', 'karachi', 'Clifton', 'area', 24.8180, 67.0300, 5600000, 40),
  area('bahria-rwp', 'rawalpindi', 'Bahria Town', 'society', 33.5280, 73.0940, 1600000, 55),
  area('saddar', 'rawalpindi', 'Saddar', 'area', 33.5960, 73.0540, 2600000, 25),
  area('peoples', 'faisalabad', 'Peoples Colony', 'area', 31.4070, 73.1060, 1700000, 35),
  area('wapda-mux', 'multan', 'Wapda Town', 'society', 30.2410, 71.4760, 1100000, 32),
];

export const cityById = (id) => CITIES.find((c) => c.id === id);
