# Requirements Document

## Introduction

Marqetise is a storytelling-led digital solutions company in Ghana ("Beyond Marketing") with three units: Digital Growth, Academy and Cybersecurity. This spec describes the **existing, approved product** so it can be rebuilt from scratch or verified feature by feature: a public marketing website, a consultation booking flow, and an admin CMS ("Studio"), backed by a **PHP 8 + MySQL API for InterServer shared hosting** (no PostgreSQL), with a **database-free demo mode** that runs entirely in the browser.

Steering files in `.kiro/steering/` (product, tech, structure, design-system, security) apply to every requirement. Copy and image assets are in `.kiro/skills/marqetise-build/assets/` (`content.json`, logos, 14 WebP images, admin thumbnails); the SQL schema is in `.kiro/skills/marqetise-build/references/schema.sql`.

Glossary: **Draft** = unpublished admin copy of the content document; **Published** = what visitors see; **Demo mode** = `VITE_DATA_DRIVER` not equal to `production`; **Slot** = a bookable time, e.g. `09:00`; **Accra time** = timezone `Africa/Accra` (UTC+0, no daylight saving).

## Requirements

### Requirement 1: Site shell, navigation and routing

**User Story:** As a visitor, I want a consistent header, footer and fast page transitions, so that I can move around the site easily on any device.

#### Acceptance Criteria
1. WHEN the public app loads THEN the system SHALL use hash routing with routes `/`, `/about`, `/services`, `/academy`, `/academy/:slug`, `/cybersecurity`, `/contact`, `/book`, and a NotFound page for any other path.
2. WHEN a visitor navigates between routes THEN the system SHALL scroll to the top and play a blue gradient wipe transition with the Marqetise mark.
3. WHEN a route path begins with `/admin` in the public app THEN the system SHALL redirect to `admin.html#/admin`.
4. The header SHALL show the logo, the visible navigation links from settings (default: About, Services, Academy, Cybersecurity with a "Soon" badge, Contact) and an orange "Book a consultation" button that links to `/book`.
5. WHEN the page is scrolled by more than 0 px THEN the header SHALL become solid (opaque paper backdrop with a white pill and hairline border) so that page content never shows through it.
6. WHEN the current route is `/`, `/cybersecurity` or `/academy/:slug` AND the page is not scrolled THEN the header SHALL render transparent with the white logo.
7. WHEN the viewport is 980 px wide or less THEN the header SHALL replace the links with a burger button that opens a full-screen blue menu with a circular reveal, listing Home plus every visible link and the booking button; body scroll SHALL be locked while it is open.
8. The footer SHALL show contact details, social links and the footer note from settings, and SHALL state that "Illustrative" images are AI-generated.
9. The page SHALL offer a "Skip to content" link targeting `#main` and a visible focus ring on all interactive elements.
10. WHEN site settings define colours THEN the system SHALL apply them to the `--blue` and `--orange` CSS variables and set the document title and meta description from SEO settings.

### Requirement 2: Home page

**User Story:** As a prospective client, I want the home page to explain what Marqetise does and invite me to act, so that I can decide whether to book or explore.

#### Acceptance Criteria
1. The Home page SHALL render, in order, these editable sections (each with `data-section`): hero, marquee strip, units (business units bento), services list, approach ("How we think"), academy teaser (course tickets), selected work (case studies and testimonial), call to action.
2. The hero SHALL show the eyebrow, headline "Beyond marketing.", subheading, background image, two buttons (Book a consultation → `/book`, Explore the Academy → `/academy`), glass chips (Strategy, Systems, Skills, Responsible practice), an animated paper-plane flight path and a plane cursor effect on pointer devices.
3. The units section SHALL show the three business units with name, description, focus, status badge (Active / Enrolling / In development) and a link to its page.
4. The services section SHALL list the six services with icon, title and link to `/services`.
5. The academy teaser SHALL show each course as a boarding-pass ticket (code, title, price, delivery, duration) linking to `/academy/:slug`.
6. IF a section is hidden in the admin THEN the system SHALL NOT render that section.
7. WHEN the visitor prefers reduced motion THEN the system SHALL disable the plane, marquee and reveal animations.

### Requirement 3: About page

**User Story:** As a visitor, I want to learn who Marqetise is, its vision and its people, so that I can trust the brand.

#### Acceptance Criteria
1. The About page SHALL render the sections: hero (with a cycling company name), banner, vision/mission/positioning, journey timeline, core values, unit priorities, team, call to action.
2. The timeline SHALL list the four dated events from content in order; the values section SHALL list the six core values with icons.
3. The team section SHALL show only members marked visible; a member with an empty name or photo SHALL render as a labelled placeholder rather than fake data.
4. All copy SHALL come from the content document; vision, mission, positioning, principle and ambition SHALL come from `brand`.

### Requirement 4: Services page

**User Story:** As a business owner, I want to see each service in detail and jump to booking it, so that I can pick the right help.

#### Acceptance Criteria
1. The Services page SHALL show a page hero and a row for each of the six services (number, icon, title, image, blurb, bullet items) in admin order.
2. WHEN a visitor presses the per-service button (default label "Talk to us about this") THEN the system SHALL navigate to `/book?service=<slug>` and the booking form SHALL preselect that service.
3. WHEN a service is added, edited, reordered or deleted in the admin and published THEN the Services page, Home services list and booking service list SHALL reflect it.
4. The page SHALL end with the shared call-to-action card.

### Requirement 5: Academy page

**User Story:** As an aspiring digital marketer, I want to see Academy courses, prices and what I will learn, so that I can choose a course.

#### Acceptance Criteria
1. The Academy page SHALL render: hero, banner with stats (numeric stats use an animated counter), course tickets, "Learn by doing" features, gallery, call to action.
2. Each course ticket SHALL show code, title, price (GHS), delivery mode, duration and link to the course page.
3. The gallery grid children SHALL use `min-width: 0` so no horizontal overflow occurs at 360 px.

### Requirement 6: Course detail page

**User Story:** As a prospective student, I want the full curriculum and cohort details for a course, so that I can decide to enrol.

#### Acceptance Criteria
1. WHEN `/academy/:slug` matches a published course THEN the system SHALL show hero (title, purpose, price, delivery, duration, ticket code), curriculum accordion, an enrol card and the next cohort date (or a "Next cohort" placeholder pill when none is dated), and a link to the other course.
2. The curriculum SHALL show each module titled with the course's unit label ("Week" or "Part") and numbered, expandable to its bullet items.
3. The enrol button (default "Reserve a seat") SHALL link to `/contact`.
4. IF the slug is unknown THEN the system SHALL show the NotFound page.

### Requirement 7: Cybersecurity page and waitlist

**User Story:** As someone interested in digital safety, I want to follow Marqetise's cybersecurity progress and join a waitlist, so that I hear when services open.

#### Acceptance Criteria
1. The page SHALL show an "In development" hero with the honest note, three build stages (Building competence — Now, Validating demand — Now, Governance risk and compliance — Later) and a waitlist form.
2. WHEN a visitor submits a name and valid email THEN the system SHALL create a submission of type `waitlist` with interest "Cybersecurity" and show a success message; the form SHALL NOT claim an email was sent.
3. IF the submission fails (validation, rate limit, network) THEN the system SHALL show the server's message and keep the entered values.

### Requirement 8: Contact page

**User Story:** As a visitor, I want to send Marqetise a message, so that I can ask a question that is not a booking.

#### Acceptance Criteria
1. The Contact page SHALL show a hero, a form and a contact-details block (email, phone/WhatsApp, location, hours, social links) and a map placeholder card.
2. The form SHALL have toggle chips for interest (Digital Growth, Academy, Cybersecurity, Workshop), full name (required), email (required), phone/WhatsApp, business/brand and message.
3. WHEN valid data is submitted THEN the system SHALL store a submission of type `contact` with status `New` and show a confirmation; the note SHALL state that the form does not send email by itself.
4. Contact details that still read "to be provided" SHALL render as orange dashed placeholder pills.
5. The Contact form SHALL NOT be used for booking consultations.

### Requirement 9: Consultation booking flow (public)

**User Story:** As a client, I want to choose a service, pick a date and time on a calendar and leave a short message, so that I can request a consultation without emailing back and forth.

#### Acceptance Criteria
1. Every "Book a consultation" button on the site (header, mobile menu, hero, CTA cards, service rows) SHALL open `/book`.
2. The booking page SHALL present five steps with a stepper — Service, Date, Time, Details, Confirm — and allow going back to completed steps.
3. WHEN `/book?service=<slug>` is opened with a bookable slug THEN the system SHALL preselect that service.
4. Step 1 SHALL list bookable services (those enabled in booking settings, or all published services when none are selected) as selectable cards with icon and title.
5. Step 2 SHALL show a Monday-first month calendar in Accra time. Past dates, closed weekdays and blocked dates SHALL be disabled; today SHALL be marked; the previous-month button SHALL be disabled on the current month.
6. WHEN a date is chosen THEN the system SHALL load availability for that date and show time chips for every slot between opening and closing time at the configured slot length; booked, passed and unavailable slots SHALL be disabled with a reason.
7. WHEN the selected date is today THEN slots at or before the current Accra time SHALL be unavailable.
8. Step 4 SHALL collect full name (required), email (required, valid), phone/WhatsApp (required) and an optional message of **at most 300 characters** with `maxLength` enforced and a live counter.
9. Step 5 SHALL summarise service, date (e.g. "Monday, 7 December 2026"), time with end time, duration and contact details, and offer "Edit details" and "Confirm booking".
10. WHEN the visitor confirms THEN the system SHALL create a booking with status `pending`, show a "Request received" success state with the summary and offer "Book another" and "Back home"; the page SHALL state that nothing was emailed and that the team can see the request in the admin studio.
11. IF the chosen slot was taken meanwhile THEN the system SHALL show "That time is already booked.", return the visitor to the Time step and refresh the slots.
12. The panel SHALL scroll into view between steps without being covered by the sticky header or the Demo pill; errors and confirmations SHALL use `aria-live`.
13. IF the booking calendar cannot be loaded THEN the system SHALL show an error message rather than a blank page.

### Requirement 10: Booking rules and double-booking prevention (server)

**User Story:** As the business owner, I want the server to enforce availability, so that no two clients can hold the same slot.

#### Acceptance Criteria
1. The API SHALL validate on the server: service exists and is bookable; date is `YYYY-MM-DD`, not in the past (Accra) and not blocked; weekday is a working day; time is a generated slot; today's time has not passed; name 1–120, email valid ≤190, phone 1–40, message ≤300.
2. WHEN a booking is created THEN the API SHALL, inside a transaction, lock and check for any non-cancelled booking at the same date and time (`SELECT … FOR UPDATE`) and respond 409 "That time is already booked." if found.
3. The `bookings` table SHALL carry a nullable unique column `active_slot` (`"YYYY-MM-DD HH:MM"` while the booking holds the slot, `NULL` when cancelled) so that a duplicate insert fails with SQLSTATE 23000 even under a race, which the API SHALL map to 409.
4. WHEN a booking is cancelled THEN `active_slot` SHALL be set to `NULL` so the slot can be booked again; WHEN it is reactivated THEN the API SHALL re-check for a clash and return 409 if the slot has been retaken.
5. The API SHALL allow at most **20 booking requests per session per hour** (429 afterwards) and SHALL require a valid CSRF token on `POST /api/bookings`.
6. Booking timestamps SHALL be stored in UTC and slot dates/times SHALL be treated as Africa/Accra wall-clock; weekday maths SHALL use the Accra zone.
7. The default calendar SHALL be Monday–Saturday, 09:00–17:00, 30-minute slots, Sunday closed, no blocked dates, all services bookable, timezone fixed to Africa/Accra.
8. The demo driver SHALL enforce exactly the same rules in the browser (shared `src/booking/schedule.js`).

### Requirement 11: Content model, draft and publish

**User Story:** As an admin, I want to edit content safely and publish it when ready, so that visitors never see half-finished changes.

#### Acceptance Criteria
1. The system SHALL model all editable content as one JSON document with the keys `version`, `brand`, `settings`, `units`, `timeline`, `values`, `services`, `courses`, `team`, `testimonials`, `caseStudies`, `media`, `pages` (see `design.md`), stored as **draft** and **published** copies.
2. WHEN an anonymous visitor requests content THEN the API SHALL return only the published document; WHEN a signed-in user requests content THEN the API SHALL return the draft.
3. WHEN an editor changes anything THEN the admin SHALL autosave the draft (debounced 400 ms) and the preview SHALL update without publishing.
4. WHEN a user with the `publish` permission presses Publish THEN the API SHALL copy the draft to published, stamp `publishedAt`, and write an activity entry.
5. WHEN a user presses Discard changes THEN the draft SHALL be reset to the published copy.
6. WHEN an Owner or Admin presses Reset content THEN draft and published SHALL be restored to `database/content.default.json`.
7. WHEN the admin preview receives a draft THEN the public app SHALL deep-merge it over the shipped defaults so a missing key never breaks rendering; the API SHALL reject a saved document that lacks `pages`, `settings`, `services`, `courses`, `team` or `media` with 422, and SHALL save a document atomically in one transaction (clear the status copy, re-insert, commit).

### Requirement 12: Data drivers (demo and production)

**User Story:** As the developer, I want one UI that runs with no database for the client demo and against MySQL in production, so that I can share a prototype safely and then go live.

#### Acceptance Criteria
1. WHEN `VITE_DATA_DRIVER` is anything other than `production` THEN the data layer SHALL use an in-browser store persisted in `localStorage` key `marqetise:db`, with no network calls to an API.
2. WHEN `VITE_DATA_DRIVER=production` THEN the data layer SHALL call the PHP API at `VITE_API_BASE` (default `./api`) with credentials and CSRF.
3. In demo mode the public site SHALL show a compact blue "Demo" pill (bottom-left) whose panel offers Reset to the original copy; edits, uploads, submissions and bookings SHALL persist only in that browser and updates SHALL sync across tabs through the `storage` event.
4. The admin and public app SHALL use identical screens in both modes; only `src/api/client.js` branches on the driver.
5. The demo build SHALL include seeded sample submissions, users, bookings and activity, labelled as demo data.
6. WHEN the production content API is unreachable THEN the public site SHALL fall back to the bundled `content.json` and log a warning.

### Requirement 13: Admin sign-in, shell and dashboard

**User Story:** As a staff member, I want to sign in and see what needs attention, so that I can manage the site quickly.

#### Acceptance Criteria
1. `admin.html` SHALL be a separate hash-routed app with routes `/admin/login`, `/admin`, `pages`, `pages/:id`, `services`, `academy`, `academy/:slug`, `team`, `case-studies`, `media`, `submissions`, `bookings`, `settings`, `users`; unauthenticated users SHALL be redirected to the login screen.
2. The sidebar SHALL group links: Overview (Dashboard); Content (Pages, Services, Academy & courses, Team & testimonials, Case studies, Media library); Engage (Submissions, Bookings) with new-item badges; Settings (Site settings, Users & roles).
3. The shell SHALL offer a light/dark theme toggle persisted in `localStorage` key `marqetise:theme`, a Publish button, unpublished-changes indicator and sign-out.
4. The Dashboard SHALL show KPI cards (Pages live, Unpublished changes, Contact messages, Cyber waitlist), a content-status table, an "Info still needed" checklist for placeholder fields, a submissions-last-14-days chart and recent edits.
5. The login screen SHALL show an email/password form, error messages, and in demo mode SHALL display the demo credentials.
6. WHEN sign-in fails 8 times in 15 minutes in one session THEN the API SHALL respond 429.
7. The admin SHALL be `noindex` and SHALL work from 360 px up.

### Requirement 14: Admin page editor

**User Story:** As an admin, I want to edit every landing page section by section with a live preview, so that I can change the site without a developer.

#### Acceptance Criteria
1. The Pages screen SHALL list all landing pages (Home, About, Services, Academy, one page per course, Cybersecurity, Contact; the Book page is linked from navigation) as grid or list with last-changed state.
2. `pages/:id` SHALL show the page's sections defined in `src/admin/schema.js` (Home: hero, units, services, approach, academy, work, cta; About: hero, banner, vision, timeline, values, priorities, team, cta; Services: hero, detail button, cta; Academy: hero, banner and stats, courses, why, gallery, cta; Course: hero, curriculum, shared enrol card, shared cta; Cybersecurity: hero, stages, waitlist; Contact: hero, form, contact details, map).
3. Field types SHALL include text, textarea, image (opens the media picker), images, link (label + target), list, cards (repeatable groups), number, icon picker (whitelisted Lucide icons) and select.
4. Sections marked hideable SHALL have a visibility toggle; hidden sections SHALL not render publicly.
5. A live preview iframe (`?preview`) SHALL show the draft; focusing a section SHALL scroll to and flash the matching `data-section` and typing SHALL update the preview immediately through `postMessage` (same origin only).
6. Headline fields SHALL hint that "the last word animates in orange".

### Requirement 15: Admin services

**User Story:** As an admin, I want to manage the six services, so that offers stay accurate.

#### Acceptance Criteria
1. The Services screen SHALL list services with drag-to-reorder and let the admin add, edit and delete them.
2. Editing SHALL cover title, URL slug, icon, image, blurb and a reorderable list of bullet items.
3. A new service SHALL appear in the booking form once published (and, if a restricted service list is configured in booking settings, once enabled there).
4. The API SHALL expose `GET|POST /api/services` and `GET|PUT|DELETE /api/services/{slug}` with `content` permission for writes.

### Requirement 16: Admin Academy and courses

**User Story:** As an academy coordinator, I want to maintain courses, curriculum and cohorts, so that students see current information.

#### Acceptance Criteria
1. The Academy screen SHALL show a card per course plus an "add course" card; each opens `academy/:slug` (CourseEditor).
2. The course editor SHALL cover title, price, duration, mode (select), ticket code (max 4 chars, upper-case), curriculum unit label (Week, Part, Module…), URL slug (changing it updates the URL), image, purpose, reorderable curriculum modules with bullet items, and cohorts (name, start date, end date, mode, seats, status).
3. The API SHALL expose `GET|POST /api/courses`, `GET|PUT|DELETE /api/courses/{slug}` and `GET|POST|PUT|DELETE /api/courses/{slug}/cohorts[/{id}]`, with server-side clipping (slug via slugify, code ≤32, title ≤190, price ≤64).

### Requirement 17: Admin team and testimonials

**User Story:** As an admin, I want to manage team cards and testimonials, so that the About and Home pages stay current.

#### Acceptance Criteria
1. The screen SHALL have Team and Testimonials tabs with counts.
2. Team members SHALL have name, role, photo, bio and a visible toggle, edited in a modal; empty fields render as placeholders publicly.
3. Testimonials SHALL have quote, name, role, company and a published toggle; only published ones render.
4. The API SHALL expose `/api/team` and `/api/testimonials` (list, create, update, delete by id).

### Requirement 18: Admin case studies

**User Story:** As an admin, I want to manage case studies, so that "Selected work" shows approved work only.

#### Acceptance Criteria
1. The screen SHALL list case studies and allow add, edit, delete with title, tag, image, client, brief, results, a "concept mockup" flag and a publish status.
2. Concept studies SHALL be labelled as concept visuals on the public site.
3. The API SHALL expose `/api/case-studies` (list, create, update, delete by id).

### Requirement 19: Admin media library

**User Story:** As an admin, I want to upload and reuse images, so that I can change visuals without a developer.

#### Acceptance Criteria
1. The Media screen SHALL show all assets in grid or list view with filter tabs (All, Illustrations, Logos, Uploads) and search, show image size and a warning icon when alt text is missing, and allow editing alt text and deleting.
2. WHEN a file is dropped or chosen THEN the system SHALL upload it: in production via `POST /api/media/upload`; in demo mode by resizing it in the browser and storing a data URL.
3. The API SHALL accept only JPEG, PNG, WebP or GIF verified by `getimagesize`, at most 5 MB, store them under random names in `api/uploads/`, and return `{id, src, name, alt, w, h, kb, kind, generated}`.
4. The media picker modal SHALL be reused by every image field.

### Requirement 20: Admin submissions inbox

**User Story:** As a staff member, I want one inbox for contact messages and waitlist sign-ups, so that I can follow up.

#### Acceptance Criteria
1. The screen SHALL be a two-pane inbox with tabs All, Contact and Waitlist (with New counts), search, a list and a detail pane (name, email, phone, company, interest, message, time).
2. Status SHALL be one of `New`, `Read`, `Replied`, `Archived` and be changeable; delete SHALL be available to roles with `submissions` write permission.
3. Viewers SHALL see the inbox read-only.
4. The API SHALL expose `GET|POST /api/submissions` and `PATCH|PUT|DELETE /api/submissions/{id}`.

### Requirement 21: Admin bookings and booking settings

**User Story:** As an admin, I want to see and manage consultation bookings and set when I am available, so that I control my calendar.

#### Acceptance Criteria
1. The Bookings screen SHALL list bookings (service, name, email, phone, date, time, message, status) newest first, with a status filter (all, pending, confirmed, cancelled, completed) and search over name, email, service and date.
2. An admin SHALL be able to change a booking's status among `pending`, `confirmed`, `cancelled`, `completed`; the UI SHALL confirm the change and a clash on reactivation SHALL show the server's 409 message.
3. A "Booking calendar" card SHALL let an owner/admin edit: bookable services (checkboxes), working weekdays, opening and closing time, slot length (15, 30, 45, 60, 90 or 120 minutes) and blocked dates (month calendar), then save.
4. The API SHALL reject invalid settings (closing before opening, no working day, bad time format, > 366 blocked dates, invalid slot length) with 422.
5. The sidebar SHALL show a badge with the number of pending bookings.
6. The API SHALL expose `GET /api/bookings` (permission `submissions`), `PATCH /api/bookings/{id}` (write permission), `GET /api/booking/settings` (public) and `PUT /api/booking/settings` (permission `settings`).

### Requirement 22: Admin site settings

**User Story:** As an admin, I want to manage site-wide details, so that every page stays consistent.

#### Acceptance Criteria
1. Settings SHALL have tabs: General (site name, tagline, footer note), Contact (email, phone/WhatsApp, location, hours), Socials (reorderable name + URL), SEO (title with 60-char counter, description with 160-char counter, keywords, share image, Google and social card previews), Brand colours (primary, accent, live preview), Navigation (label, target, badge, visibility, reorder, CTA button) and Data (content reset).
2. Placeholder contact values SHALL be flagged "Placeholders until you add real details".
3. The API SHALL expose `GET|PUT /api/settings` (write needs `settings`).

### Requirement 23: Admin users and roles

**User Story:** As the owner, I want to control who can sign in and what they can do, so that content stays safe.

#### Acceptance Criteria
1. The Users screen SHALL list users with role, status (Active, Invited, Disabled) and last sign-in, and show the four roles with their permissions: Owner and Admin (content, publish, media, submissions, settings, users), Editor (content, media, submissions; cannot publish), Viewer (submissions, read-only).
2. An authorised user SHALL invite a user by email and role (never Owner), change role or status, and remove users; the API SHALL refuse to change or remove the Owner and refuse a user removing themselves.
3. Invited users SHALL be stored with status `Invited` and an unusable password hash `!`; the API SHALL NOT email invitations and an invited user cannot sign in until activated (no activation flow is part of this scope).
4. A signed-in user SHALL be able to change their own password (current password required, minimum 8 characters).
5. The API SHALL expose `GET /api/roles`, `GET|POST /api/users`, `PUT|PATCH|DELETE /api/users/{id}`, `POST /api/auth/password`.

### Requirement 24: Activity log

**User Story:** As an owner, I want a trail of changes, so that I know who published what.

#### Acceptance Criteria
1. The system SHALL record actor, action (Edited, Published, Reset, Invited, Updated…), target and UTC time for significant admin actions in `activity_log`.
2. The Dashboard SHALL show recent edits ("Recent edits") with relative times.
3. The API SHALL expose `GET /api/activity` (signed-in) and `POST /api/activity` (content permission).

### Requirement 25: Security

**User Story:** As the owner, I want the site hardened for shared hosting, so that client data and the admin are protected.

#### Acceptance Criteria
1. The API SHALL require `X-CSRF-Token` on every mutating request, use PHP sessions with `HttpOnly`, `SameSite=Lax` and `Secure` (when HTTPS) cookies, and regenerate the session id on login.
2. Passwords SHALL be stored only as `password_hash` values; the repository SHALL contain no plaintext secrets; `api/config.php` SHALL be gitignored; uploads and session storage SHALL be gitignored.
3. Roles SHALL be enforced on the server (401 unauthenticated, 403 forbidden, Viewer read-only).
4. Public forms SHALL be rate limited per session (contact/waitlist 30/hour, bookings 20/hour, login 8 per 15 minutes).
5. All SQL SHALL use prepared statements; all request fields SHALL be length-limited; request bodies over 12,000,000 bytes SHALL be rejected with 413.
6. `api/.htaccess` SHALL block direct access to `config*.php`, `dev-router.php` and `src/`, and uploads SHALL never execute scripts.
7. WHEN `debug` is false THEN error responses SHALL not leak exception messages or paths.

### Requirement 26: Visual design, motion, responsiveness and accessibility

**User Story:** As a visitor on any device, I want a modern, fast, accessible experience that feels like the Marqetise brand.

#### Acceptance Criteria
1. The UI SHALL use blue `#113DA5` as the primary and orange `#F36409` as the secondary colour with the tokens, fonts (Bricolage Grotesque, Inter Tight, JetBrains Mono) and components described in `design-system.md`.
2. Animations SHALL use the shared easing `cubic-bezier(.22, 1, .36, 1)` and SHALL be disabled for users who prefer reduced motion.
3. The layout SHALL have no horizontal scrolling from 360 px to 1920 px and SHALL be verified at 1440, 1024, 768 and 390 px.
4. Images SHALL have alt text, lazy-load below the fold, and AI-generated images SHALL be labelled "Illustrative · AI-generated".
5. Colour contrast of body text SHALL meet WCAG AA; forms SHALL have programmatic labels; interactive custom controls SHALL be keyboard operable.

### Requirement 27: Deployment and operations

**User Story:** As the developer, I want clear, repeatable deployment to a static host (demo) and to InterServer (production), so that go-live is low risk.

#### Acceptance Criteria
1. `npm run build` SHALL produce a static demo in `dist/` with two HTML entries (`index.html`, `admin.html`) and relative asset paths; `vercel.json` SHALL rewrite `/admin` to `/admin.html`.
2. `npm run build:production` SHALL build the same UI wired to the PHP API.
3. The README SHALL document the InterServer steps: create MySQL database and user in cPanel, import `schema.sql` then `seed.sql` in phpMyAdmin, upload `dist/` contents and the `api/` folder, create `api/config.php`, make `api/uploads` and `api/storage` writable, confirm PHP 8, sign in and change the owner password.
4. For an install that predates bookings, `database/migrate-bookings.sql` SHALL add the booking tables and the default calendar without touching content; `seed.sql` SHALL NOT be re-imported on a live site.
5. If the site lives in a subfolder THEN `upload_url` in `config.php` SHALL be set to `/subfolder/api/uploads`.
6. An optional manual GitHub Actions workflow SHALL publish the demo build to GitHub Pages.

### Requirement 28: Quality gates

**User Story:** As the developer, I want automated checks, so that regressions are caught before delivery.

#### Acceptance Criteria
1. `npm run lint` and `npm run typecheck` SHALL pass.
2. `npm test` SHALL run `scripts/demo-store.test.mjs` covering login, inbox, publish, course price edit, upload, booking creation, slot blocking, cancel-and-rebook, rejected invalid bookings and reset.
3. `scripts/api-smoke.mjs` SHALL exercise the PHP API when it is running: health, CSRF login, course price edit, publish, contact submission, image upload, booking create (CSRF required), double-booking conflict, closed-day rejection, status change, cancel-and-free, reset.
4. Browser scripts (`scripts/browser-demo.mjs`, `scripts/browser-booking.mjs`, Playwright) SHALL walk the demo and the booking flow end to end.
