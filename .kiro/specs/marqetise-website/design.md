# Design Document

## Overview

Marqetise is a static React single-page app pair (public site + admin) plus an optional PHP/MySQL JSON API. A single **data layer** (`src/api/client.js`) hides whether data comes from the in-browser demo store or from the API, so every screen is written once. Content is one JSON document edited as a **draft** and **published** atomically. Consultation booking is a separate small domain (settings + bookings) with server-enforced availability.

Key decisions (with reasons):
- **MySQL + plain PHP, no framework** — the client hosts on InterServer shared hosting that has no PostgreSQL and no Node process; PHP 8 + PDO runs everywhere there.
- **Static frontend with hash routing** — uploads as plain files, no server rewrite rules needed.
- **Demo driver in the browser** — the client can click through a "real" prototype with zero backend and zero database; the same build flag switches to production.
- **One content document, two statuses** — simple mental model for editors (edit → preview → publish) and a cheap, atomic publish.
- **Booking uniqueness in the database** (`active_slot` UNIQUE) in addition to a transactional check — correct under concurrency without needing application locks.

## Architecture

```mermaid
flowchart LR
  V[Visitor browser] -->|static files| H[(Static host / public_html)]
  subgraph SPA[React apps]
    P[Public app index.html] --- A[Admin app admin.html]
    P --> C[src/api/client.js]
    A --> C
  end
  C -- VITE_DATA_DRIVER != production --> D[demoStore.js + localStorage marqetise:db]
  C -- VITE_DATA_DRIVER = production --> API[PHP API api/index.php]
  API --> M[(MySQL via PDO)]
  API --> U[api/uploads images]
  API --> S[api/storage sessions]
```

### Request lifecycle (production)
1. Apache rewrites `/api/...` to `api/index.php` (unless the file exists, e.g. uploads).
2. `index.php` sets JSON + security headers, loads classes, registers an exception handler (500 with a generic message unless `debug`), loads `config.php`, starts the session, opens PDO, calls `handle_request`.
3. `handle_request` normalises the path (`request_path()`), routes by method + path, checks CSRF/permissions, validates input, runs prepared statements, answers with `Response::ok([...])` → `{ "ok": true, ... }` or `Response::error(msg, status)` → `{ "ok": false, "error": msg }`.

## Frontend design

### Public app (`src/main.jsx`, `src/App.jsx`)
- `main.jsx`: import fonts + `styles.css`; in production call `hydratePublished()` (falls back to bundled content on failure); render `<HashRouter><App/></HashRouter>`.
- `App.jsx`: `useSiteSettings()` (apply colours, title, meta), `usePreviewBridge()` (admin iframe focus/flash), `/admin*` → `AdminRedirect`; `MotionConfig reducedMotion="user"`; skip link; `Nav`, `DemoBadge`, `AnimatePresence` routes, `Footer`.
- Content access: `useContent()` returns the current document from a `useSyncExternalStore` store (`content/store.js`); helpers `img()`, `isPh()`, `addSubmission()`.

### Page → section map (`data-section` ids)
| Route | Component | Sections |
| --- | --- | --- |
| `/` | `Home` | hero, (marquee), units, services, approach, academy, work, cta |
| `/about` | `About` | hero, banner, vision, timeline, values, priorities, team, cta |
| `/services` | `Services` | hero (PageHero), service rows, cta |
| `/academy` | `Academy` | hero (PageHero), banner, courses, why, gallery, cta |
| `/academy/:slug` | `Course` | hero, curriculum (accordion, enrol card), cta |
| `/cybersecurity` | `Cyber` | hero, stages, waitlist |
| `/contact` | `Contact` | hero (PageHero), form, details, map |
| `/book` | `Book` | PageHero, stepper panel, summary card |

### Booking page state machine (`Book.jsx`)
`step: 0 service → 1 date → 2 time → 3 details → 4 confirm → done`. State: `service`, `month` (YYYY-MM), `date`, `slots[]`, `time`, `form{name,email,phone,message}`, `busy`, `err`, `done`. Date change → `api.getAvailability(date)`; confirm → `api.createBooking({service,date,time,name,email,phone,message})`; 409 → back to step 2 + refetch. Shared helpers in `src/booking/schedule.js`: `DEFAULT_BOOKING`, `accraParts/accraToday`, `weekdayIndex`, `addDays`, `monthMatrix`, `shiftMonth`, `dayClosed`, `slotEnd`, `nextOpenDate`, `consultationPath`, `normalizeSettings`, validation.

### Admin app (`src/admin`)
- `AdminProvider` (`state.jsx`) owns `session`, `draft`, `published`, `submissions`, `bookings`, `bookingSettings`, `users`, `activity`, `theme`, toasts; `update(path, value, label)` immutably sets a path in the draft and logs an activity label; a 400 ms debounce saves the draft; `publish()`, `discard()`, `resetAll()`.
- `Layout.jsx`: sidebar groups, topbar (theme toggle, discard, Publish with pending count, user menu), content outlet.
- `schema.js`: declarative section/field definitions per page (`getPages(content)`); `PageEditor` renders fields with `FieldBy`; `Preview.jsx` embeds the public site (`?preview`) and posts `marq:content` / `marq:focus` messages.
- Role awareness: UI disables Publish without the `publish` permission and hides write actions for Viewer; the server remains authoritative.

### Component inventory
Public: `Nav`, `Footer`, `Cta`, `PageHero`, `Btn`, `Ticket`, `HeroPlane`, `PlaneCursor`, `DemoBadge`, and in `motion.jsx` `Page`, `Reveal`, `Words`, `Magnetic`, `Counter`, `Figure`, `Eyebrow`, `Placeholder`, `Val`, `Icon`. Admin: `ui.jsx` kit (see `design-system.md`).

## Content document model (`src/content/content.json`)
```
version: int
brand:      { name, tagline, about, positioning, principle, vision, mission, ambition }
settings:   { siteName, tagline,
              contact{email,phone,location,hours}, socials[{name,url}],
              seo{title,description,ogImage,keywords}, colors{primary,accent},
              nav[{label,to,badge,visible}], navCta{label,to}, footerNote }
units[]:    { key, name, short, desc, focus, to, status, img, summary }
timeline[]: { date, name, text }          values[]: { name, icon, text }
services[]: { slug, icon, title, img, blurb, items[] }
courses[]:  { slug, code, title, price, purpose, delivery, duration, img, unitLabel,
              modules[{title, items[]}], cohorts[{id,name,start,end,mode,seats,status}] }
team[]:     { id, name, role, photo, bio, visible }
testimonials[]: { id, quote, name, role, company, published }
caseStudies[]:  { id, title, tag, img, client, brief, results, concept, status }
media[]:    { id, src, name, alt, w, h, kb, kind (Illustration|Logo|Upload), generated }
pages: {
  home:    { hero{eyebrow,title,text,image,cta1{label,to},cta2{label,to},chips[]}, marquee{hidden,items[]}, units, services, approach, academy, work, cta }
  about:   { hero, banner, vision, timeline, values, priorities, team, cta }
  services:{ hero, detailCta, cta }
  academy: { hero, banner{...,stats[{v,label}]}, courses, why{eyebrow,title,text,feats[{icon,t,d}]}, gallery, cta }
  course:  { enrolCta, cta }
  cyber:   { hero{badge,title,text,note,image}, stages{eyebrow,title,items[{icon,t,d,s}]}, waitlist{title,text,button} }
  contact: { hero{eyebrow,title,text}, form{interests[],button,note}, map{label} }
}
```
The exact shipped copy is the file `.kiro/skills/marqetise-build/assets/content.json` — copy it verbatim into `src/content/content.json` and `database/content.default.json`.

## MySQL schema (summary — full DDL in `.kiro/skills/marqetise-build/references/schema.sql`)
Engine InnoDB, charset `utf8mb4_unicode_ci`, all timestamps UTC.

| Table | Purpose / key columns |
| --- | --- |
| `roles` | `name` unique, `description`, `permissions` JSON |
| `admin_users` | `name`, `email` unique, `password_hash`, `role_id` FK, `status` ENUM(Active, Invited, Disabled), `is_demo`, `last_login_at` |
| `settings` | one row per `status` (draft/published): site name, tagline, contact_*, seo_*, color_primary/accent, nav_cta_*, footer_note, `brand_json` |
| `content_meta` | per status: `version`, `updated_at`, `published_at`, `extras_json` |
| `social_links`, `nav_links` | per status, ordered (`sort_order`), nav has `badge`, `visible` |
| `business_units`, `timeline_events`, `core_values` | ordered lists per status |
| `pages` + `page_sections` | page slug per status; each section row has `section_key`, `sort_order`, `hidden`, `payload` JSON |
| `services` + `service_items` | service per status (unique `status,slug`) + ordered bullet rows |
| `courses` + `curriculum_modules` + `curriculum_items` + `cohorts` | course tree per status; `unit_label` default "Week" |
| `team_members`, `testimonials`, `case_studies`, `media_assets` | keyed by `(status, *_key)` |
| `submissions` | `type` ENUM(contact, waitlist), contact fields, `status` ENUM(New, Read, Replied, Archived), `is_demo`, `created_at` |
| `booking_settings` | single row `id=1`: `timezone`, `slot_minutes`, `day_start`, `day_end`, `working_days` JSON, `service_slugs` JSON, `blocked_dates` JSON |
| `bookings` | `service_slug/title`, `slot_date` DATE, `slot_time` CHAR(5), `duration_minutes`, `name`, `email`, `phone`, `message` VARCHAR(300), `status` ENUM(pending, confirmed, cancelled, completed), `is_demo`, `created_at`, **`active_slot` VARCHAR(32) NULL UNIQUE** |
| `activity_log` | `actor`, `action`, `target`, `created_at` |

`ContentStore` (PHP) maps the JSON document ⇄ these tables per `status`: `load($pdo, $status)` assembles the document; `save($pdo, $status, $doc, $markPublished)` runs in one transaction (`clear` + inserts), validates required keys, clips strings (`clip`), and bumps `content_meta`. Publishing = `save('published', load('draft'), true)`. `defaultDocument()` reads `database/content.default.json`.

Seed (`database/seed.sql`, generated by `npm run seed` from `scripts/build-seed.mjs` + `content.json` + `src/admin/demo.js`): roles, the first Owner (`james@marqetise.example`) seeded with the **unusable hash `!`** (the owner sets a real bcrypt hash at setup — command documented in the README — or `SEED_OWNER_HASH` is passed to the generator), all other users with hash `!`, both content copies, sample submissions, default booking settings, activity. Never commit a plaintext password or a usable hash.

## API design (all under `/api`, JSON)
| Method + path | Auth | Notes |
| --- | --- | --- |
| `GET /health` | public | `{mode:'production', php}` after `SELECT 1` |
| `GET /auth/csrf` | public | `{token}` |
| `POST /auth/login` | public + CSRF | `{email,password}` → `{user}`; rate limited 8/15 min |
| `POST /auth/logout` | CSRF | |
| `GET /auth/me` | public | `{user}` or `{user:null}` |
| `POST /auth/password` | CSRF + signed in | `{current,next}` min 8 |
| `GET /content` | public | published document + `publishedAt` |
| `GET /content/draft` | signed in | `{content, published, publishedAt}` |
| `PUT /content/draft` | `content` | whole document |
| `POST /content/publish` | `publish` | |
| `POST /content/discard` | `content` | draft ← published |
| `POST /content/reset` | `settings` + Owner/Admin | both ← default |
| `GET|POST /services`, `GET|PUT|DELETE /services/{slug}` | read: scope by auth; write: `content` | slug unique → 409 |
| `GET|POST /courses`, `GET|PUT|DELETE /courses/{slug}`, `GET|POST|PUT|DELETE /courses/{slug}/cohorts[/{id}]` | `content` | |
| `GET|POST /team`, `/testimonials`, `/case-studies` + `PUT|DELETE /…/{id}` | `content` | generic `collection_*` helpers |
| `GET /media`, `POST /media/upload`, `PUT|DELETE /media/{id}` | `media` | image validation, 5 MB |
| `GET /settings`, `PUT /settings` | write: `settings` | `{settings, brand}` |
| `GET|POST /submissions`, `PATCH|PUT|DELETE /submissions/{id}` | POST public + CSRF + 30/h; others `submissions` | |
| `GET /booking/settings` | public | |
| `PUT /booking/settings` | `settings` | validated |
| `GET /booking/availability?date=YYYY-MM-DD` | public | `{settings,date,closed,slots[{time,available,reason}]}` |
| `POST /bookings` | public + CSRF + 20/h | → 201 `{booking}`; 409 on clash |
| `GET /bookings` | `submissions` | latest 500 |
| `PATCH /bookings/{id}` | `submissions` write | `{status}` |
| `GET /roles`, `GET|POST /users`, `PUT|PATCH|DELETE /users/{id}` | signed in / `users` | owner protections |
| `GET|POST /activity` | signed in / `content` | |

Status codes: 200/201 success, 204 OPTIONS, 400 bad JSON, 401 sign-in required, 403 CSRF/permission, 404 not found, 409 conflict, 413 payload, 422 validation, 429 rate limit, 503 not configured / DB down, 500 generic.

## Booking sequence
```mermaid
sequenceDiagram
  participant B as Browser (Book.jsx)
  participant A as PHP API
  participant D as MySQL
  B->>A: GET /booking/settings
  B->>A: GET /booking/availability?date=2026-12-07
  A->>D: SELECT slot_time FROM bookings WHERE slot_date=? AND status<>'cancelled'
  A-->>B: slots[{time, available, reason}]
  B->>A: POST /bookings (X-CSRF-Token)
  A->>A: rate limit, booking_validate (Accra time)
  A->>D: BEGIN; SELECT … FOR UPDATE (same date+time, not cancelled)
  alt slot free
    A->>D: INSERT … active_slot='2026-12-07 09:00'; COMMIT
    A-->>B: 201 {booking pending}
  else taken or UNIQUE violation (23000)
    A-->>B: 409 That time is already booked.
  end
```
Slot generation: from `day_start` stepping `slot_minutes` while `t + step <= day_end` (minimum step 15). A day is closed if it is blocked, not a working weekday (0=Sunday … 6=Saturday, evaluated at 12:00 Accra), or in the past.

## Authentication and authorization
Session-based. `Auth::user` loads user + role permissions each request; `requireUser` (401, 403 when Invited), `requireRead(perm)` (403 without permission), `requirePerm(perm)` (also refuses Viewer). Permission names: `content`, `publish`, `media`, `submissions`, `settings`, `users`. See `security.md`.

## Demo store (`src/api/demoStore.js`)
`createDemoStore(storage, seed)` returns the same operations as the API (login/me/logout, readPublished/readDraft, saveDraft, publish, discard, reset, courses, services, collections, media upload (data URL), submissions, users, activity, booking settings, availability, createBooking, updateBooking, bootstrap). State shape: `{published, draft, submissions, bookings, bookingSettings, users, activity, session, publishedAt, csrf}` persisted under `marqetise:db`. It throws errors carrying `.status` like the API. `memoryStorage()` allows Node tests. `browserDemo.js` wires it to `localStorage`.

## Error handling
- API: validation → 422 with a human message; conflicts → 409; unexpected exceptions → 500 `{ok:false,error:'Something went wrong.'}` (message only when `debug`).
- Client: `http()` converts non-OK or `ok:false` to an `Error` with `.status`; screens show toasts (admin) or inline messages (public forms, booking). Booking 409 returns the user to the time step.
- Public site never shows a blank page: content falls back to the bundled JSON.

## Testing strategy
- Unit/integration: `npm test` (`scripts/demo-store.test.mjs`) against `createDemoStore(memoryStorage(), …)`.
- API smoke: `node scripts/api-smoke.mjs` against `php -S 127.0.0.1:8099 -t api api/dev-router.php` with a local MySQL (requires a seeded DB, plus an owner password set at setup). The script reads `SMOKE_EMAIL` / `SMOKE_PASSWORD` from environment variables and exits with a clear message when they are missing; never commit a password.
- Static quality: `npm run lint`, `npm run typecheck`.
- Browser: `scripts/browser-demo.mjs` and `scripts/browser-booking.mjs` (Playwright, headless Chromium) walk the demo and the booking flow; manual visual pass at 1440/1024/768/390.
- Acceptance: each requirement's criteria are verified by the task that implements it (see `tasks.md`).
