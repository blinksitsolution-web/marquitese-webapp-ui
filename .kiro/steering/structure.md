---
inclusion: always
---
# Project structure and conventions

```
/
├─ index.html              public entry (theme-color #113DA5)
├─ admin.html              admin entry (noindex, theme read from localStorage 'marqetise:theme')
├─ vite.config.js          two inputs, base './', /api dev proxy → 127.0.0.1:8099
├─ vercel.json             static demo build, /admin → /admin.html
├─ .env                    VITE_DATA_DRIVER=demo, VITE_API_BASE=./api
├─ eslint.config.js  jsconfig.json  package.json
├─ public/                 logo.png logo-white.png mark.png favicon.png, img/*.webp (14 images),
│                          admin/index.html (redirect to ../admin.html#/admin), admin-assets/thumbs/*.webp
├─ src/
│  ├─ main.jsx  App.jsx    public bootstrap + routes + settings/preview hooks
│  ├─ styles.css           ALL public CSS (tokens at top of :root)
│  ├─ pages/               Home About Services Academy Course Cyber Contact Book NotFound (.jsx)
│  ├─ components/          Nav Footer Cta PageHero Buttons(Btn) Ticket HeroPlane PlaneCursor DemoBadge motion(ease,Icon,Page,Reveal,Words,Magnetic,Counter,Figure,Eyebrow,Placeholder,Val) icons.js
│  ├─ booking/schedule.js  shared booking rules (Accra date helpers, month matrix, slot generation, validation)
│  ├─ content/             content.json (shipped copy) + store.js (useContent, img(), isPh(), addSubmission)
│  ├─ api/                 mode.js client.js demoStore.js browserDemo.js (single data layer for both drivers)
│  └─ admin/
│     ├─ main.jsx AdminApp.jsx Layout.jsx state.jsx ui.jsx icons.js schema.js demo.js Preview.jsx admin.css
│     └─ screens/ Login Dashboard Pages PageEditor Services Academy Team Cases Media Submissions Bookings Settings Users (.jsx)
├─ api/                    PHP 8 REST API (index.php, .htaccess, config.example.php, dev-router.php, src/*.php, storage/, uploads/)
├─ database/               schema.sql  seed.sql  migrate-bookings.sql  content.default.json
├─ scripts/                build-seed.mjs  make-content.mjs  data.js  demo-store.test.mjs  api-smoke.mjs  browser-*.mjs
└─ .github/workflows/pages.yml   optional manual GitHub Pages demo deploy
```

## Naming and style
- Components `PascalCase.jsx`; helpers/stores `camelCase.js`; one page component per file in `src/pages`.
- JSON content keys are camelCase (`navCta`, `footerNote`, `caseStudies`, `unitLabel`). SQL columns are snake_case; `ContentStore` maps between them.
- Pages declare editable sections with `data-section="<id>"`; the admin preview iframe (`?preview`) scrolls to and flashes that section on focus (`marq:focus` / `marq:content` postMessage, same-origin only).
- Every editable text on the public site must come from `useContent()`; hard-code only structure and fallback strings.
- Image paths in content are site-root paths (`/img/hero.webp`); resolve with `img()` (prefixes `.` for relative hosting; passes `data:`, `http(s):`, `blob:` through). Uploaded images are `data:` URLs in demo mode and `/api/uploads/<file>` in production.
- `isPh()` detects "to be provided" placeholders so the UI can show the orange dashed placeholder style.
- CSS: add new rules to the existing stylesheet near related blocks; reuse tokens; admin classes are prefixed `a-` (e.g. `.a-badge`, `.a-sort`), booking classes `bk-`/`book-`.
- PHP: one handler file routes by method + path with `Response::ok()` / `Response::error()` (JSON `{ok:true,...}` / `{ok:false,error}`); helpers `field_string`, `request_json`, `flag`, `decode_json`; classes `Auth` and `ContentStore`, procedural helpers for bookings.
- Files that must never be committed: `api/config.php`, `api/uploads/*` (except `.htaccess`, `.gitkeep`), `api/storage/*`, `.env.local`, `node_modules/`, `dist/`.

## Where to change what
- Copy → admin or `src/content/content.json` (and `database/content.default.json` + `npm run seed`).
- New editable section → page JSX (`data-section`) + `src/admin/schema.js` + content JSON + `ContentStore` mapping if it needs a new table.
- New API route → `api/src/handlers.php` (or `Bookings.php`), mirror it in `src/api/client.js` and `src/api/demoStore.js`, then extend `scripts/demo-store.test.mjs` and `scripts/api-smoke.mjs`.
