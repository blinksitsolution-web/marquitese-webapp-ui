---
inclusion: fileMatch
fileMatchPattern: ["src/**/*.css", "src/**/*.jsx", "index.html", "admin.html"]
---
# Design system (match the existing UI exactly)

Brand: **blue `#113DA5` is the primary colour, orange `#F36409` is the secondary / action accent.** Blue dominates surfaces, headings accents and navigation; orange is for the primary CTA, highlights, the last accent word, focus rings and the Demo dot. Style: modern 2026 SaaS-meets-editorial — big display type, pill buttons, rounded 28px cards, soft blue shadows, generous whitespace, motion on scroll. Source of truth: the `:root` block at the top of `src/styles.css`. Never hard-code a hex that has a token.

## Tokens (public site, `src/styles.css`)
| Token | Value | Use |
| --- | --- | --- |
| `--blue` | `#113DA5` | primary (overridable at runtime from Settings → colours) |
| `--blue-600 / -700 / -800 / -900 / -950` | `#1748C2 / #0E3490 / #0B2A78 / #081F5C / #061642` | hovers, dark sections, hero shade |
| `--blue-50 / --blue-100` | `#EEF2FC / #DCE5F8` | tints, active nav pill, dashed ticket divider |
| `--orange` | `#F36409` | secondary / CTA (overridable) |
| `--orange-600` | `#DB5600` (runtime: `color-mix(in srgb, accent 88%, black)`) | CTA hover |
| `--orange-50` | `#FFF1E8` | placeholder pill background |
| `--ink / --ink-2 / --muted` | `#0A1433 / #3A4566 / #6B7594` | text |
| `--paper / --white / --line` | `#F6F8FD / #fff / rgba(10,20,51,.09)` | page background, surfaces, hairlines |
| `--display` | Bricolage Grotesque Variable → Inter Tight → system | h1–h4, big numerals |
| `--body` | Inter Tight Variable → system | body (17px / 1.6) |
| `--mono` | JetBrains Mono | eyebrows, chips, codes (uppercase, tracking .14em, 12px) |
| `--r` / `--r-sm` | `28px` / `16px` | card / small radius |
| `--ease` | `cubic-bezier(.22, 1, .36, 1)` | all transitions (framer: `[0.22, 1, 0.36, 1]`) |
| `--shadow` | `0 1px 2px rgba(10,20,51,.04), 0 12px 40px -12px rgba(17,61,165,.18)` | cards |

Admin tokens (`src/admin/admin.css`): `--a-primary #113DA5`, `--a-accent #F36409`, `--a-bg #F4F6FB`, `--a-panel #FFFFFF`, `--a-text #0A1433`, green `#12A150`, red `#D9363E`, radius `--r:16px / --r-sm:10px`, body 14px, **light and dark themes** via `[data-theme='dark']` on `<html>` (dark primary `#4F7BEA`, accent `#FF7A26`, bg `#060B1A`; persisted in `localStorage 'marqetise:theme'`).

## Typography
- Headings: display font, weight 600, `letter-spacing: -.03em`, `line-height: 1.02`. Hero title `clamp(64px, 12.5vw, 196px)`, `.h2` `clamp(38px, 5.4vw, 72px)` max 15ch, `.lead` `clamp(17px, 1.4vw, 20px)`.
- `.eyebrow`: mono 12px uppercase blue with an orange `.dot` before it (`.eyebrow.light` on dark).
- The **last word of a headline** can animate in and be orange/blue via `Words` (`accentLast`) and `.accent-word`.

## Layout and spacing
- `.container` width `min(1240px, 100% - 48px)` (mobile `calc(100% - 32px)`), `.container.narrow` 860px. Section padding `clamp(72px, 8.5vw, 120px)` vertical. Section headers use `.sec-head` (title left, link/intro right, wraps). Gaps are multiples of 4: 8, 12, 16, 24, 28, 32.
- Cards: white, `border-radius: var(--r)`, `--shadow`, 1px `--line` border; hover lifts (`translateY(-8px)` for tickets).

## Components (reuse, do not recreate)
- **Nav** (`Nav.jsx`): fixed pill bar inside `.nav-inner` (max 1280px). On dark hero pages (`/`, `/cybersecurity`, `/academy/:slug`) it is transparent with the white logo until scroll. **Sticky solid header**: once `scrollY > 0` it becomes `.is-solid` — opaque `--paper` backdrop plus a white pill with a hairline border and shadow, so page text never shows through. CTA pill "Book a consultation" (orange) always goes to `/book`. Below 980px the links hide and a burger opens a full-screen blue menu with a circular `clip-path` reveal.
- **Btn** (`Buttons.jsx`): pill with a trailing circular icon that rotates 45° on hover. Variants: `primary` (orange, glow shadow), `ghost` (white + blue border/icon), `glass` (translucent on dark). Magnetic hover wrapper.
- **Page transition** (`Page` in `motion.jsx`): blue gradient wipe with the brand mark, 0.7s.
- **Reveal / Words / Counter / Magnetic / Figure**: scroll-in fade-up (`y:32`, 0.8s, once), word-by-word headline reveal, animated counters, magnetic buttons, `Figure` image with the "Illustrative · AI-generated" label.
- **Hero** (Home): full-bleed image + blue shade + dot grain, paper-plane `HeroPlane` flight path (SVG `draw` animation, mobile variant `.flight-mob`), `PlaneCursor`, glass `.chip`s, bobbing scroll hint, marquee strip (`.marquee`, 40s linear).
- **Bento** business-unit cards, **service rows** (`.svc-row`, number + icon + title + arrow, hover float image on pointer devices only), **Ticket** boarding-pass course cards (dashed divider, barcode, notched mask), **timeline** (`.tl`), **values** grid, **team** cards (photo or labelled placeholder), **curriculum accordion** (`.mod-*`), **CTA card** with orbit rings and a plane icon, **Footer** with columns and the AI-image note.
- **Forms**: labels above inputs, `.form-2` two-column rows (single column ≤560px), `.sel-chip` toggle chips for "interest". Honest note under the form: "This form does not send email by itself."
- **Booking** (`Book.jsx`): five-step pill stepper (`.book-steps`: Service, Date, Time, Details, Confirm; inactive steps show icon only on mobile), service cards (`.book-svc`, 2-up), calendar (`.bk-cal`, Monday-first, closed/past days disabled, today ring, selected = blue), time chips (`.book-times`), details form, confirm summary, success state "Request received". Right column shows a summary card; the panel scrolls itself into view between steps while keeping clear of the Demo pill.
- **Placeholder pill** (`.ph`): orange dashed border, `--orange-50` background, mono — used for "to be provided" values.
- **Demo pill** (`.demo-badge`): fixed bottom-left (12px), `z-index: 90`, compact blue pill with an orange dot labelled "Demo"; click opens a small panel with a Reset button (orange). It must never cover form controls: `body.has-demo` adds scroll padding and footer bottom padding (96px), and pages must account for it when scrolling.
- **Admin UI kit** (`src/admin/ui.jsx`): `Ic`, `Btn`, `Badge` (tones gray/blue/orange/green/red + dot), `Demo` tag, `PageHead` (eyebrow + title + sub), `Card`, `Tabs`, field components (`TextField`, `AreaField`, `SelectField`, `Toggle`, `LinkField`, `IconField`, `ImageField`/`ImagesField` with `MediaPicker`, `ListField`, `CardsField`, `SortList` drag-reorder), `Modal`, `Empty`.

## Animation rules
- Easing always `--ease`; entrance durations 0.4–0.8s; hover 0.25–0.5s. Use CSS keyframes already defined: `bob`, `draw`, `pulse`, `marq`, `spin`, `hover`, `blob`, `ping`, `floaty`, `editflash`.
- Everything must honour `prefers-reduced-motion` (framer `MotionConfig reducedMotion="user"` plus the global CSS override at the end of `styles.css`). Never autoplay anything that cannot be stopped.

## Responsive rules
Breakpoints used: **1080px** (hide hero visuals, 2-col → 1-col grids), **980px** (nav collapses to burger), **900px** (hide hover-float images), **860px**, **720px** (swap desktop flight SVG for mobile), **560px** (single-column forms, 2-up team, simplified tickets/modules, hide scroll hint). Every grid child needs `min-width: 0` (fixes the mobile Academy gallery overflow: `.gallery > * { min-width: 0; }`). No horizontal scroll at 360px. Tap targets ≥ 40px. Test at 1440, 1024, 768 and 390 widths.

## Accessibility
Skip link ("Skip to content" → `#main`), visible focus ring (`outline: 3px solid var(--orange); outline-offset: 3px`), labelled forms, `aria-pressed` on toggle chips/days, `aria-live` for booking errors/confirmation, calendar days have full-date `aria-label`s, decorative icons `aria-hidden`, alt text on every image (AI images flagged "Illustrative").
