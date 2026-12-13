// Stands in for the backend: state lives in the browser and survives a refresh.
// Replace these actions with API calls when the server is connected.
import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_STATE, DEMO_USERS } from './data/seed.js';
import { SEED_LISTINGS } from './data/listings.js';
import { AREAS } from './data/locations.js';
import { nowStamp } from './lib/format.js';

const KEY = 'homepulse-demo-v1';
const Store = createContext(null);

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved ? { ...INITIAL_STATE, ...saved } : INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
};

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked: the demo still works for this visit.
    }
  }, [state]);

  const toast = useCallback((message) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const patch = useCallback((fn) => setState((s) => ({ ...s, ...fn(s) })), []);

  const actions = useMemo(() => {
    const updateItem = (key, id, changes) => patch((s) => ({ [key]: s[key].map((x) => (x.id === id ? { ...x, ...changes } : x)) }));
    return {
      patch,
      updateItem,
      // Role changes are transitions so they land together with the route change that goes with them.
      setRole: (role) => startTransition(() => patch(() => ({ role }))),
      toggleFavourite: (id) =>
        patch((s) => ({ favourites: s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [id, ...s.favourites] })),
      updateListing: (id, changes) => patch((s) => ({ listingPatches: { ...s.listingPatches, [id]: { ...s.listingPatches[id], ...changes } } })),
      addListing: (listing) => patch((s) => ({ addedListings: [listing, ...s.addedListings] })),
      addSavedSearch: (search) => patch((s) => ({ savedSearches: [{ id: `s${Date.now()}`, alerts: true, frequency: 'Daily digest', matches: 0, ...search }, ...s.savedSearches] })),
      addInquiry: (inquiry) => patch((s) => ({ inquiries: [{ id: `q${Date.now()}`, date: 'Just now', status: 'New', note: '', mine: true, ...inquiry }, ...s.inquiries] })),
      addReport: (report) => patch((s) => ({ reports: [{ id: `RPT-${2085 + s.reports.length}`, status: 'Pending', ...report }, ...s.reports] })),
      log: (entry) => patch((s) => ({ audit: [{ id: `l${Date.now()}`, admin: DEMO_USERS.admin.name, time: nowStamp(), ...entry }, ...s.audit] })),
      readAll: (who) => patch((s) => ({ notifications: { ...s.notifications, [who]: s.notifications[who].map((n) => ({ ...n, read: true })) } })),
      reset: () => startTransition(() => setState(INITIAL_STATE)),
    };
  }, [patch]);

  const listings = useMemo(
    () => [...state.addedListings, ...SEED_LISTINGS].map((l) => (state.listingPatches[l.id] ? { ...l, ...state.listingPatches[l.id] } : l)),
    [state.addedListings, state.listingPatches],
  );
  const areas = useMemo(
    () => [...AREAS, ...state.addedAreas].map((a) => (state.areaPatches[a.id] ? { ...a, ...state.areaPatches[a.id] } : a)),
    [state.addedAreas, state.areaPatches],
  );
  // Listings of suspended or blocked owners stay hidden from buyers.
  const activeListings = useMemo(() => {
    const hidden = new Set(state.users.filter((u) => u.ownerId && u.status !== 'Active').map((u) => u.ownerId));
    return listings.filter((l) => l.status === 'active' && !hidden.has(l.ownerId));
  }, [listings, state.users]);

  // A suspended or blocked account is treated as signed out.
  const isBlocked = useCallback(
    (role) => state.users.some((u) => u.email === DEMO_USERS[role]?.email && u.status !== 'Active'),
    [state.users],
  );
  const role = isBlocked(state.role) ? 'guest' : state.role;
  // Demo user details, including anything changed on a profile page.
  const account = useCallback((who) => DEMO_USERS[who] && { ...DEMO_USERS[who], ...state.profiles[who] }, [state.profiles]);

  const value = useMemo(
    () => ({ ...state, role, isBlocked, account, ...actions, listings, activeListings, areas, toasts, toast, listingById: (id) => listings.find((l) => l.id === id) }),
    [state, role, isBlocked, account, actions, listings, activeListings, areas, toasts, toast],
  );

  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const useStore = () => useContext(Store);
