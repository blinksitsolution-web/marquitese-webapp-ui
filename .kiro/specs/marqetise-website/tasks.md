# Implementation Plan

Build order for a **from-scratch** build of Marqetise. Each top-level task is a coherent, testable slice; tasks later in the list depend on earlier ones. Assets (copy, logos, images, SQL) are in `.kiro/skills/marqetise-build/assets/` and `.../references/`. Follow the steering files for stack, design and security. **Never write a password anywhere.** If the project already contains the code (for example the GitHub repo), use "Sync Files" / "Check which tasks are already complete" and only fill the gaps.

Conventions for every task: keep `npm run lint` and `npm test` green; reuse tokens and components from `design-system.md`; do not add features that are not in `requirements.md`.

- [ ] 1. Scaffold the Vite + React project
  - Create `package.json` (`"type": "module"`) with scripts `dev`, `dev:api`, `build`, `build:demo`, `build:production`, `preview`, `lint`, `typecheck`, `test`, `seed`.
  - Dependencies: `react`, `react-dom`, `react-router-dom`, `framer-motion`, `lucide-react`, `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/inter-tight`, `@fontsource/jetbrains-mono`. Dev: `vite`, `@vitejs/plugin-react`, `eslint`, `@eslint/js`, `globals`, `typescript`, `playwright`.
  - `vite.config.js`: `base: './'`, React plugin, two inputs (`index.html`, `admin.html`), `/api` dev proxy to `http://127.0.0.1:8099` (strip `/api`), `chunkSizeWarningLimit: 900`.
  - `.env` with `VITE_DATA_DRIVER=demo` and `VITE_API_BASE=./api`; `eslint.config.js` (flat config, browser globals, `no-unused-vars` warn with `^_` ignore, allow empty catch); `jsconfig.json` (checkJs over `src/api`); `.gitignore` from `references/gitignore.txt`.
  - `index.html` (theme-color `#113DA5`, description meta, favicon) and `admin.html` (noindex, early theme script reading `marqetise:theme`).
  - Copy `assets/*.png` to `public/` (`logo.png`, `logo-white.png`, `mark.png`, `favicon.png`), `assets/img/*.webp` to `public/img/`, `assets/admin-assets/*` to `public/admin-assets/thumbs/`; create `public/admin/index.html` redirecting to `../admin.html#/admin`.
  - _Requirements: 12.4, 26.1, 27.1_

- [ ] 2. Content store and shared copy
  - [ ] 2.1 Add `src/content/content.json` (verbatim from `assets/content.json`) and `database/content.default.json` (same file).
    - _Requirements: 11.1_
  - [ ] 2.2 Implement `src/content/store.js`: `KEYS`, `DEFAULTS`, `isPreview` (`?preview` query), deep `merge`, `useContent()` via `useSyncExternalStore`, `setContent`, `hydratePublished()`, `img()`, `isPh()`, `addSubmission()`, `storage` event sync and the `marq:content` postMessage handler (same origin, preview only).
    - _Requirements: 11.2, 11.7, 12.3, 14.5_

- [ ] 3. Data layer: mode switch, demo store, API client
  - [ ] 3.1 `src/api/mode.js` — `isDemoMode()` is true unless `VITE_DATA_DRIVER === 'production'`.
    - _Requirements: 12.1, 12.2_
  - [ ] 3.2 `src/booking/schedule.js` — `DEFAULT_BOOKING` (Africa/Accra, 30 min, 09:00–17:00, Mon–Sat, no blocked dates, no service restriction), `BOOKING_STATUSES`, Accra date/time helpers using `Intl.DateTimeFormat`, `weekdayIndex`, `addDays`, `monthMatrix` (Monday-first), `shiftMonth`, `normalizeSettings`, `slotsFor`, `slotEnd`, `dayClosed`, `consultationPath`, `nextOpenDate`, `validateBooking` (rules from Requirement 10).
    - _Requirements: 9.5–9.8, 10.1, 10.6–10.8_
  - [ ] 3.3 `src/admin/demo.js` — `ROLES` (Owner, Admin, Editor, Viewer with the permission lists in `security.md`), sample users (the first marked `you`), `DEMO_SUBMISSIONS`, `DEMO_BOOKINGS` (two sample appointments), `SEED_ACTIVITY`; all labelled demo.
    - _Requirements: 12.5, 23.1_
  - [ ] 3.4 `src/api/demoStore.js` — `createDemoStore(storage, seed)` + `memoryStorage()`, `DEMO_DB_KEY = 'marqetise:db'`, demo credential constants (shown on the demo login screen only), all operations listed in `design.md`, errors with `.status`, booking double-booking and cancel/rebook rules identical to the API.
    - _Requirements: 10.8, 11.3–11.6, 12.1, 12.3_
  - [ ] 3.5 `src/api/browserDemo.js` (wire to `localStorage`) and `src/api/client.js` (`api` object; `ensureCsrf`, `http` with `credentials: 'include'`, `X-CSRF-Token`, JSON/multipart, `wrap` errors; each method branches on `isDemoMode()`; `bootstrap()` loads draft, submissions, users, activity, bookings, booking settings in parallel tolerating 403).
    - _Requirements: 12.2, 12.4_
  - [ ]* 3.6 Write `scripts/demo-store.test.mjs` (Node `assert`): login failure/success, submission create/status, draft edit + publish, course price draft vs published, media upload data URL, booking create, slot blocking, invalid bookings rejected, cancel frees the slot, reset restores defaults. Run with `npm test`.
    - _Requirements: 28.2_

- [ ] 4. Design system and shared UI
  - [ ] 4.1 `src/styles.css` — `:root` tokens, base resets, typography, `.container`, `.section`, `.eyebrow`, `.btn*`, `.chip`, `.ph`, `.dot`, focus ring, skip link, reduced-motion override, and the Demo pill styles (`design-system.md`).
    - _Requirements: 26.1, 26.2_
  - [ ] 4.2 `src/components/icons.js` (curated Lucide whitelist) and `motion.jsx` (`ease`, `Icon`, `Page` with wipe, `Reveal`, `Words`, `Magnetic`, `Counter`, `Figure` with "Illustrative · AI-generated" label, `Eyebrow`, `Placeholder`, `Val`).
    - _Requirements: 26.2, 26.4_
  - [ ] 4.3 `Buttons.jsx` (`Btn` variants primary/ghost/glass, rotating icon), `PageHero.jsx`, `Cta.jsx` (orbit rings, plane icon, booking + Academy buttons).
    - _Requirements: 1.4, 9.1_
  - [ ] 4.4 `Nav.jsx` (transparent-on-dark → solid on scroll, burger + full-screen blue menu with circle reveal, booking CTA), `Footer.jsx` (links, contact via `Val`, socials, footer note, copyright), `DemoBadge.jsx` (compact blue pill, panel with Reset, `body.has-demo`).
    - _Requirements: 1.4–1.8, 12.3_

- [ ] 5. App shell and routing
  - `src/main.jsx` (fonts, CSS, `hydratePublished` in production, `HashRouter`), `src/App.jsx` (`useSiteSettings`, `usePreviewBridge`, `AdminRedirect`, `MotionConfig`, skip link, `AnimatePresence` routes for `/`, `/about`, `/services`, `/academy`, `/academy/:slug`, `/cybersecurity`, `/contact`, `/book`, `*`), `NotFound.jsx`.
  - Smoke check: all routes render in demo mode with no console errors.
  - _Requirements: 1.1–1.3, 1.9, 1.10_

- [ ] 6. Public pages (one sub-task per page; content from `useContent()`)
  - [ ] 6.1 Home: hero with `HeroPlane` + `PlaneCursor`, chips, marquee, units bento, services list, approach, Academy tickets (`Ticket.jsx`), selected work + testimonial, CTA; honour hidden sections.
    - _Requirements: 2.1–2.7_
  - [ ] 6.2 About: hero with name cycler, banner, vision/mission/positioning, timeline, values, unit priorities, team (visible only, placeholders), CTA.
    - _Requirements: 3.1–3.4_
  - [ ] 6.3 Services: hero, service rows with hover float image (pointer devices only), per-service button to `/book?service=<slug>`, CTA.
    - _Requirements: 4.1–4.4_
  - [ ] 6.4 Academy: hero, banner stats with `Counter`, tickets, "Learn by doing", gallery (`.gallery > * { min-width: 0 }`), CTA.
    - _Requirements: 5.1–5.3_
  - [ ] 6.5 Course detail: hero + ticket meta, curriculum accordion using `unitLabel`, next-cohort line/placeholder, enrol card → `/contact`, other-course link, NotFound for unknown slug.
    - _Requirements: 6.1–6.4_
  - [ ] 6.6 Cybersecurity: "In development" hero, three stages, waitlist form (`type: 'waitlist'`, interest "Cybersecurity").
    - _Requirements: 7.1–7.3_
  - [ ] 6.7 Contact: hero, interest chips, form (`type: 'contact'`), details block with placeholders, map card, "does not send email" note.
    - _Requirements: 8.1–8.5_
  - [ ] 6.8 Responsive and motion pass: breakpoints 1080/980/900/860/720/560, no horizontal scroll at 360 px, reduced-motion verified.
    - _Requirements: 26.2, 26.3_

- [ ] 7. Consultation booking page (`/book`)
  - [ ] 7.1 Build `src/pages/Book.jsx` with the five-step stepper, service cards (preselect from `?service=`), Monday-first calendar, time chips with disabled reasons, details form (name, email, phone required; message `maxLength=300` + counter), confirm summary, success "Request received" with "Book another" / "Back home".
    - _Requirements: 9.1–9.10, 9.13_
  - [ ] 7.2 Handle 409 (return to Time step and refetch), 422 messages, `aria-live` regions, step scroll-into-view that avoids the sticky header and Demo pill.
    - _Requirements: 9.11, 9.12_
  - [ ] 7.3 Booking styles (`.book-*`, `.bk-*`) in `styles.css` including mobile rules (stepper icon-only for inactive steps, 38 px day cells).
    - _Requirements: 26.3_
  - [ ]* 7.4 Playwright script `scripts/browser-booking.mjs`: pick a service, date, 09:00 slot, note → confirm → success; second attempt on the same slot is blocked.
    - _Requirements: 28.4_

- [ ] 8. Admin foundation
  - [ ] 8.1 `admin.html` entry, `src/admin/main.jsx`, `AdminApp.jsx` (login route + guarded layout routes from Requirement 13), `state.jsx` (`AdminProvider`: session, draft/published, submissions, bookings, bookingSettings, users, activity, theme, toasts, `update`, debounced autosave, `publish`, `discard`, `resetAll`, cross-tab `storage` sync in demo mode).
    - _Requirements: 11.3–11.5, 13.1_
  - [ ] 8.2 `admin.css` (light + dark tokens, layout, tables, badges, modals, forms, drag lists, inbox, calendar) and `icons.js`.
    - _Requirements: 13.3, 26.1_
  - [ ] 8.3 `ui.jsx` kit: `Ic`, `Btn`, `Badge`, `Demo`, `PageHead`, `Card`, `Tabs`, `TextField`, `AreaField`, `SelectField`, `Toggle`, `LinkField`, `IconField`, `MediaPicker`, `ImageField`, `ImagesField`, `SortList`, `ListField`, `CardsField`, `FieldBy`, `Modal`, `Empty`, `ago`, `initials`, `fileToMedia`.
    - _Requirements: 14.3, 19.4_
  - [ ] 8.4 `Layout.jsx` (grouped sidebar with Submissions/Bookings badges, topbar with theme toggle, Discard, Publish + pending count, user menu) and `screens/Login.jsx` (shows demo credentials in demo mode only).
    - _Requirements: 13.2, 13.3, 13.5_
  - [ ] 8.5 `screens/Dashboard.jsx` (KPIs, content status table, "Info still needed", 14-day submissions chart, recent edits).
    - _Requirements: 13.4, 24.2_

- [ ] 9. Admin content screens
  - [ ] 9.1 `schema.js` (declarative sections per page) + `Pages.jsx` + `PageEditor.jsx` + `Preview.jsx` (iframe `?preview`, `marq:focus` / `marq:content`), visibility toggles.
    - _Requirements: 14.1–14.6_
  - [ ] 9.2 `Services.jsx` (drag reorder, add/edit/delete, items list) .
    - _Requirements: 15.1–15.3_
  - [ ] 9.3 `Academy.jsx` + `CourseEditor` (course fields, modules/items, cohorts, slug rename updates URL).
    - _Requirements: 16.1–16.2_
  - [ ] 9.4 `Team.jsx` (team modal + testimonials tab), `Cases.jsx`, `Media.jsx` (tabs, grid/list, search, alt text, upload, delete).
    - _Requirements: 17.1–17.3, 18.1–18.2, 19.1–19.2_
  - [ ] 9.5 `Settings.jsx` with tabs General, Contact, Socials, SEO (counters + previews), Brand colours, Navigation, Data (reset).
    - _Requirements: 22.1–22.2_

- [ ] 10. Admin engagement and access screens
  - [ ] 10.1 `Submissions.jsx` — two-pane inbox, tabs All/Contact/Waitlist, search, status change, delete, read-only for Viewer.
    - _Requirements: 20.1–20.3_
  - [ ] 10.2 `Bookings.jsx` — list with status filter + search, status select with confirmation, "Booking calendar" card (services, weekdays, open/close, slot length, blocked dates calendar, save), sidebar pending badge.
    - _Requirements: 21.1–21.3, 21.5_
  - [ ] 10.3 `Users.jsx` — user list, role cards, invite modal (no Owner), role/status change, delete, change-own-password.
    - _Requirements: 23.1–23.4_

- [ ] 11. MySQL schema and seed
  - [ ] 11.1 Create `database/schema.sql` from `references/schema.sql` (drop + create all tables, FKs, indexes, `bookings.active_slot` UNIQUE, JSON columns, utf8mb4).
    - _Requirements: 10.3, 11.1_
  - [ ] 11.2 Create `database/migrate-bookings.sql` from `references/migrate-bookings.sql` (CREATE TABLE IF NOT EXISTS + default booking row; does not touch content).
    - _Requirements: 27.4_
  - [ ] 11.3 Write `scripts/build-seed.mjs` + `npm run seed` generating `database/seed.sql`: roles, owner (bcrypt hash generated at build time from a secret the owner supplies; never commit a plaintext), placeholder users with hash `!`, draft + published content rows for every table via the same mapping as `ContentStore`, sample submissions, default booking settings, activity.
    - _Requirements: 11.1, 25.2_
  - [ ]* 11.4 Import schema + seed into a local MySQL 8 and verify row counts for services (6), courses (2), roles (4).

- [ ] 12. PHP API core
  - [ ] 12.1 `api/index.php`, `src/Response.php`, `src/bootstrap.php` (`api_config`, `api_db` with PDO options + UTC, `api_session` with secure cookie params and session dir `api/storage/sessions`, `request_path`, `request_json` with 12 MB cap, `field_string`, `iso_from_sql`, `decode_json`, `flag`), `api/config.example.php`, `api/.htaccess`, `api/uploads/.htaccess`, `api/dev-router.php`, `.gitkeep` files.
    - _Requirements: 25.1, 25.5–25.7_
  - [ ] 12.2 `src/Auth.php`: `checkCsrf` (hash_equals), `user`, `requireUser`, `requireRead`, `requirePerm` (Viewer read-only), `shape`, `login` (8 attempts / 15 min, session regeneration, last-login update), `logout`.
    - _Requirements: 13.6, 23.1, 25.1, 25.3, 25.4_
  - [ ] 12.3 `src/ContentStore.php`: `load`, `save` (transactional clear + insert for all tables, required-key check, clipping), `publishedAt`, `defaultDocument`.
    - _Requirements: 11.1–11.6_
  - [ ] 12.4 `src/handlers.php` routes: health, csrf, auth (login/logout/me/password), content (get/draft/publish/discard/reset), services, courses + cohorts, team, testimonials, case-studies, media (list/upload/alt/delete with `getimagesize` validation and random names), settings, submissions (public POST with 30/h limit), roles, users (owner protections), activity; `log_activity`.
    - _Requirements: 4.4, 15.4, 16.3, 17.4, 18.3, 19.3, 20.4, 22.3, 23.5, 24.3, 25.2–25.5_
  - [ ]* 12.5 Run `php -S 127.0.0.1:8099 -t api api/dev-router.php` and `VITE_DATA_DRIVER=production npm run dev`; verify login, edit, publish, reload on the public site.

- [ ] 13. Booking API
  - [ ] 13.1 `api/src/Bookings.php`: `booking_handle` routes; settings read/save with validation (slot ∈ 15/30/45/60/90/120, HH:MM, close after open, ≥ 1 working day, ≤ 366 blocked dates); `booking_availability`; `booking_validate`; `booking_create` (rate limit 20/h, transaction + `FOR UPDATE`, unique `active_slot`, 409 mapping); `booking_set_status` (re-check clash on reactivation, `active_slot` NULL on cancel); `booking_list` (500); `accra_now` using `Africa/Accra`.
    - _Requirements: 10.1–10.7, 21.4, 21.6_
  - [ ] 13.2 Require `booking_handle` from `index.php` and route it from `handle_request` before submissions.
    - _Requirements: 9.1_
  - [ ]* 13.3 Write `scripts/api-smoke.mjs`: health; CSRF required; login (credentials from environment); edit course price; publish; contact submission; image upload; booking create without token → 403, with token → 201 pending; same slot → 409; closed day → 422; confirm; cancel frees the slot; reset.
    - _Requirements: 28.3_

- [ ] 14. Wire the admin and public app to the production driver
  - Implement the production branches in `src/api/client.js` for every method; verify the admin screens against the real API: content edit, publish, media upload, submissions status, users, bookings status, booking settings.
  - Confirm `GET /api/content` (anonymous) returns only published content and the public site hydrates from it.
  - _Requirements: 11.2, 12.2, 12.4, 12.6_

- [ ] 15. Security review
  - Walk `security.md`: CSRF on every mutating route, role checks on every admin route (test as Editor and Viewer), rate limits, upload restrictions (try a PHP file renamed `.jpg`), `.htaccess` blocks (`/api/config.php`, `/api/src/…` return 403), session cookie flags, `debug=false` error output, no secrets in git (`git ls-files | grep -i config.php` must be empty).
  - _Requirements: 25.1–25.7_

- [ ] 16. Deployment assets and docs
  - [ ] 16.1 `vercel.json` (framework vite, `npm run build`, `dist`, `/admin` rewrites), `.github/workflows/pages.yml` (manual, Node 22, `VITE_DATA_DRIVER=demo`).
    - _Requirements: 27.1, 27.6_
  - [ ] 16.2 `README.md`: modes table, demo admin note (credentials only as shown on the demo login screen), local demo, checks, API routes, local MySQL run steps, InterServer deploy steps (cPanel MySQL, phpMyAdmin import, `build:production`, upload `dist/` and `api/`, `config.php`, writable `uploads`/`storage`, PHP 8, change owner password), booking migration note, `upload_url` for subfolders.
    - _Requirements: 27.2–27.5_

- [ ] 17. Final verification
  - [ ] 17.1 `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run build:production` all pass.
    - _Requirements: 28.1, 28.2, 27.1, 27.2_
  - [ ]* 17.2 Playwright walkthrough (`scripts/browser-demo.mjs`): every public route, admin sign-in, edit + publish, a booking, Bookings screen; screenshots at 1440 and 390 widths; check no horizontal overflow and that the Demo pill does not cover form controls.
    - _Requirements: 26.3, 28.4_
  - [ ] 17.3 Re-read `requirements.md` and tick every acceptance criterion; list anything deliberately out of scope (email sending, invite activation) in the README.
