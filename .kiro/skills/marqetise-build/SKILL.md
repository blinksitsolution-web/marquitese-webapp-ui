---
name: marqetise-build
description: Build or extend the Marqetise website (digital marketing brand, Ghana) end to end - Vite + React public site, consultation booking flow, admin CMS, and a PHP 8 + MySQL API for InterServer shared hosting with a database-free demo mode. Use when asked to create, rebuild, scaffold, continue or verify the Marqetise project, its pages, booking form, admin studio, API or MySQL schema.
license: Proprietary - Marqetise project material
compatibility: Node 20+ (Vite 8, React 19), PHP 8+ with PDO MySQL, MySQL 8 / MariaDB with JSON support, Apache with mod_rewrite (cPanel). No PostgreSQL.
metadata:
  project: marqetise
  version: "1.0"
  source-repo: https://github.com/blinksitsolution-web/marquitese-webapp-ui (main, commit 14d8679)
---

# Build the Marqetise project

You are building (or continuing) **Marqetise**: a storytelling-led digital solutions brand in Ghana ("Beyond Marketing"; units Digital Growth, Academy, Cybersecurity). Deliverable = a public site + a consultation booking flow + an admin CMS + a PHP/MySQL API. **Describe and build only what exists in the spec; do not invent features.**

## 1. Read first (in this order)
1. Steering (always loaded, re-read if unsure): `.kiro/steering/product.md`, `tech.md`, `structure.md`, `security.md`, and `design-system.md` when touching CSS/JSX.
2. Spec: `.kiro/specs/marqetise-website/requirements.md` (what), `design.md` (how), `tasks.md` (ordered plan, tick boxes as you go).
3. Assets in this skill folder:
   - `assets/content.json` → copy verbatim to `src/content/content.json` **and** `database/content.default.json` (approved copy; never rewrite wording).
   - `assets/*.png` → `public/` (logo, logo-white, mark, favicon). `assets/img/*.webp` → `public/img/`. `assets/admin-assets/*` → `public/admin-assets/thumbs/`.
   - `references/schema.sql`, `migrate-bookings.sql` → `database/`. `references/config.example.php`, `api.htaccess` (→ `api/.htaccess`), `uploads.htaccess` (→ `api/uploads/.htaccess`), `gitignore.txt` (→ `.gitignore`).

## 2. Non-negotiable constraints
- **Stack**: Vite + React (JS/JSX), hash routing, framer-motion, Lucide icons, fonts Bricolage Grotesque / Inter Tight / JetBrains Mono (Fontsource). Hand-written CSS with tokens. Two entries: `index.html` (site) and `admin.html` (admin).
- **Backend**: plain PHP 8 + PDO + **MySQL only** (InterServer shared hosting). **No PostgreSQL, SQLite, ORM, framework, Composer, or Node server.**
- **Demo mode**: `VITE_DATA_DRIVER` ≠ `production` ⇒ all data in the browser (`localStorage` key `marqetise:db`), no database, no network. `production` ⇒ PHP API at `VITE_API_BASE` (`./api`). Screens never branch on the driver; only `src/api/client.js` does.
- **Brand**: blue `#113DA5` primary, orange `#F36409` secondary; sticky header that turns solid on scroll; small blue "Demo" pill bottom-left in demo mode that must never cover controls.
- **Security**: CSRF `X-CSRF-Token` on every mutating request, HttpOnly/SameSite sessions, `password_hash`, roles Owner/Admin/Editor/Viewer enforced server-side, rate limits (login 8/15 min, contact 30/h, bookings 20/h), image-only uploads ≤ 5 MB with scripts disabled in `api/uploads`, prepared statements only, `api/config.php` gitignored. **Never write, print or commit a password** (use a bcrypt hash generated from a secret the owner supplies; tell the owner to change it on first login).
- **Booking**: service → calendar date → time slot → details (name, email, phone, message ≤ 300 chars) → confirm. Times in **Africa/Accra**; default Mon–Sat 09:00–17:00, 30-min slots, Sunday closed. Double-booking prevented by a `SELECT … FOR UPDATE` check **and** a UNIQUE nullable `active_slot` column (NULL when cancelled). The Contact form is **not** used for bookings.

## 3. Build order (mirrors `tasks.md`)
1. Scaffold project, configs, assets (task 1).
2. Content store + shared copy; data layer: `mode.js`, `booking/schedule.js`, `admin/demo.js`, `demoStore.js`, `client.js` (tasks 2–3). Write `scripts/demo-store.test.mjs` and keep `npm test` green.
3. Design system + shared components: `styles.css` tokens, `motion.jsx`, `Btn`, `PageHero`, `Cta`, `Nav`, `Footer`, `DemoBadge` (task 4).
4. App shell + routes (task 5), then pages: Home, About, Services, Academy, Course, Cybersecurity, Contact (task 6).
5. Booking page `/book` (task 7).
6. Admin: foundation, screens for pages/services/academy/team/cases/media/settings, submissions, bookings, users (tasks 8–10).
7. MySQL schema + seed (task 11), PHP API core (12), booking API (13), production client wiring (14).
8. Security review (15), deployment assets + README (16), final verification (17).

Work **one task at a time**: implement, run the relevant check, tick the checkbox in `tasks.md`, then continue. Prefer small commits; do not push or deploy unless asked.

## 4. Page and section reference (for `data-section` ids and admin schema)
- Home: hero, units, services, approach, academy, work, cta. About: hero, banner, vision, timeline, values, priorities, team, cta. Services: hero, detailCta, cta. Academy: hero, banner(stats), courses, why, gallery, cta. Course: hero, curriculum, enrolCta, cta. Cyber: hero, stages, waitlist. Contact: hero, form, map.
- Admin screens: Dashboard, Pages (+ section editor with live preview), Services, Academy & courses (+ cohorts), Team & testimonials, Case studies, Media library, Submissions, Bookings (+ booking calendar settings), Site settings (General, Contact, Socials, SEO, Brand colours, Navigation, Data), Users & roles.

## 5. API surface (all JSON under `/api`)
Auth: `GET /auth/csrf`, `POST /auth/login|logout|password`, `GET /auth/me`. Content: `GET /content` (published, public), `GET|PUT /content/draft`, `POST /content/publish|discard|reset`. Collections: `/services`, `/courses` (+ `/cohorts`), `/team`, `/testimonials`, `/case-studies`, `/media` (+ `/media/upload`), `/settings`. Engagement: `/submissions` (public POST), `/bookings` (public POST, admin GET/PATCH), `/booking/settings` (public GET, admin PUT), `/booking/availability?date=`. Admin: `/roles`, `/users`, `/activity`, `/health`. Responses `{ok:true,…}` or `{ok:false,error}`; statuses 401/403/404/409/413/422/429/503/500 as in `design.md`.

## 6. Definition of done
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run build:production` pass.
- Every public route and admin screen renders at 1440 / 1024 / 768 / 390 px with no horizontal scroll; reduced motion respected.
- A booking can be made end to end in demo mode and against the PHP API; a second booking of the same slot is refused (409); cancelling frees the slot.
- `git ls-files` shows no `config.php`, uploads, sessions, `.env.local`, or passwords.
- README documents the InterServer deployment (cPanel MySQL → phpMyAdmin import → upload `dist/` + `api/` → `config.php` → writable `uploads`/`storage` → change owner password).

## 7. When something is unclear
Prefer the spec and the shipped `content.json`. If the spec is silent, choose the simplest behaviour consistent with `design-system.md`, note the assumption in the README, and do not add unrequested features (payments, e-mail sending, multi-language, blog, public accounts).
