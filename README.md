# Home Pulse

Web-based real estate portal for Pakistan with zoom-adaptive, price-aware map clustering.

**Current stage: frontend (UI) only, running on sample data. No backend has been built yet.**

Frontend stack: React (Vite) + Leaflet + Supercluster.

## Run the frontend

A complete clickable showcase: public website, sign-up/login, buyer dashboard, agent/owner portal and admin panel.

```
cd client
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in client/dist
npm run preview    # serve the build locally
```

| Area | Path | Sign in at |
|---|---|---|
| Public website | `/`, `/explore`, `/property/:id` | not needed |
| Buyer dashboard | `/buyer` | `/login` |
| Agent / owner portal | `/agent` | `/login` (choose the Agent demo account) |
| Admin panel | `/admin` | `/admin/login` |

- Signing up and logging in work with any made-up details: an email in the form `a@b.com`, and for a new password at least 8 characters with letters and numbers (for example `abcd1234`).
- Each portal opens only for its own role. This check runs in the browser, so it is **not real security**.
- Nothing is sent to a server. Changes are kept in the browser (localStorage).
- To reset the demo data, clear the site's data in the browser (or run `localStorage.clear()` in the console and reload).
- Deploy as a static site: root directory `client`, build command `npm run build`, output `dist`. Page-refresh rewrites are included for Vercel (`vercel.json`) and Netlify (`public/_redirects`).
- Before a public launch: confirm the right to use the photos in `client/public/images`, replace the placeholder Privacy and Terms pages, remove the `noindex` tag in `client/index.html` if search engines should list it, and move off the free OpenStreetMap tile server if traffic grows.

## Proposed backend architecture

Not built yet. This is the plan.

| Tier | Proposed technology | Responsibility |
|---|---|---|
| Presentation | React, Leaflet, OpenStreetMap, Nominatim | The frontend above, calling the API instead of sample data |
| Application | Node.js and Express (REST API) | Business rules, access control and the services below |
| Data | PostgreSQL with PostGIS | Records and spatial queries |
| Media | Object storage | Property photos and private verification documents |
| Cache | In-memory cache | Frequently requested map clusters |

**Services**

- **Authentication:** registration, email verification, password recovery, JWT access and refresh tokens in secure cookies, account lock after repeated failures.
- **Clustering:** Supercluster; count, average, minimum and maximum price, price per marla and price band.
- **Area search:** radius and polygon queries with PostGIS.
- **Listings:** photo upload and resizing, duplicate detection, moderation, automatic expiry.
- **AI description:** server-side call to a language-model API, rate limited.
- **Notifications:** email and in-portal alerts for saved searches, inquiries and decisions.
- **Administration:** verification, moderation, user control, locations, configuration, audit log.

**Security:** hashed passwords (bcrypt), HTTPS, role and ownership checks on every request, rate limiting, input validation, and private storage for identity documents.

**Main tables:** users, agent profiles, cities and areas, properties, property images, favourites, saved searches, inquiries, reports, notifications, cluster configuration, tokens and sessions, audit log.

## Proposed API endpoints

None of these exist yet. All paths start with `/api`.

| Area | Endpoints | Access |
|---|---|---|
| Authentication | `POST /auth/register`, `/auth/verify-email`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` | Public |
| Account | `GET /me`, `PATCH /me`, `PATCH /me/password`, `DELETE /me` | Signed in |
| Map and search | `GET /clusters`, `GET /listings`, `GET /listings/:id`, `GET /areas/compare` | Public |
| Reference data | `GET /cities`, `GET /areas` | Public |
| Listings | `POST /listings`, `PATCH /listings/:id`, `DELETE /listings/:id`, `POST /listings/:id/renew`, `POST /listings/:id/status` | Verified agent or owner |
| Photos and AI | `POST /listings/:id/photos`, `POST /ai/description` | Verified agent or owner |
| Verification | `POST /verification`, `GET /verification/status` | Agent or owner |
| Favourites | `GET /favourites`, `PUT /favourites/:listingId`, `DELETE /favourites/:listingId` | Buyer |
| Saved searches | `GET /saved-searches`, `POST /saved-searches`, `PATCH /saved-searches/:id`, `DELETE /saved-searches/:id` | Buyer |
| Inquiries | `POST /listings/:id/inquiries`, `GET /inquiries`, `PATCH /inquiries/:id` | Sending: public. Reading and replying: signed in |
| Reports | `POST /listings/:id/reports` | Public |
| Notifications | `GET /notifications`, `POST /notifications/read` | Signed in |
| Agent insights | `GET /agent/performance` | Agent or owner |
| Admin: review | `GET /admin/verifications`, `POST /admin/verifications/:id/decision`, `GET /admin/listings`, `POST /admin/listings/:id/decision`, `GET /admin/reports`, `PATCH /admin/reports/:id` | Admin |
| Admin: platform | `GET /admin/users`, `PATCH /admin/users/:id/status`, `POST /admin/locations`, `PATCH /admin/locations/:id`, `GET /admin/config`, `PUT /admin/config`, `GET /admin/analytics`, `GET /admin/audit-logs` | Admin |

## Status

- **Done:** frontend UI for the public website, buyer, agent/owner and admin portals, with sample data.
- **Not built yet:** backend, database and real authentication.
- **Next:** build the backend from the proposal above, then connect the frontend by replacing the actions in `client/src/store.jsx` with API calls.
