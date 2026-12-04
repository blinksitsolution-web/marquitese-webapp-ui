---
inclusion: always
---
# Product: Marqetise

## What it is
Marqetise is a **storytelling-led digital solutions company based in Ghana** (tagline: **"Beyond Marketing"**). It helps businesses grow, equips people with practical digital skills, and is progressively building capability in responsible digital practice and cybersecurity. The project is a **public marketing website + an admin CMS ("Studio") + a consultation booking flow**, built for the client's brand. The full approved copy lives in `.kiro/skills/marqetise-build/assets/content.json` (the shipped `src/content/content.json`). Treat that file as the source of truth for wording; never invent claims, prices, clients, awards or statistics.

## Three business units
| Key | Name | Status | Public page |
| --- | --- | --- | --- |
| `growth` | Marqetise Digital Growth | Active | `/services` |
| `academy` | Marqetise Academy | Enrolling | `/academy` |
| `cyber` | Marqetise Cybersecurity | In development | `/cybersecurity` |

Timeline shown on About: 19 March 2025 DigiGrowth Hub; 2025 Alira Digital; 2025 Akéya Digital; September 2025 Marqetise.
Core values: Excellence, Growth, Integrity, Innovation, Impact, Lifelong learning.

## Audience
1. **Businesses and brands in Ghana / Africa** who need social media, brand, content, ads and campaigns (Digital Growth), and want to book a consultation.
2. **Aspiring and early-career digital marketers and creators** who enrol in Academy courses.
3. **Organisations and individuals** curious about digital safety, who can join the Cybersecurity waitlist.
4. **Marqetise staff (Owner, Admin, Editor, Viewer)** who edit content and manage inbox and bookings in the admin.

## Services (6, Digital Growth)
Social media strategy and management · Brand strategy and identity · Content creation and copywriting · Paid advertising · Digital campaigns and optimization · Workshops and consultations. Each has a slug (`social`, `brand`, `content`, `ads`, `campaigns`, `workshops`), a Lucide icon, an image, a blurb and bullet items. These six services are also the choices in the booking form.

## Academy (2 courses, shown as boarding-pass "tickets")
- **Digital Marketing Starter's Class** — code `DMS`, GHS 1,200, In-person & Online, 8 Weeks, 8 weekly modules, slug `digital-marketing-starters-class`.
- **Storytelling Content Creation** — code `STC`, GHS 500, Hybrid, 1 Week, 5 parts, slug `storytelling-content-creation`.
Each course has a purpose, curriculum modules with bullet items, and cohorts (currently "Next cohort: Planning"). The enrol button on a course goes to `/contact`.

## Cybersecurity
Honest "in development" positioning: building competence, validating demand, GRC support only in later stages. A **waitlist form** (name + email) saves a `waitlist` submission. Never present cybersecurity services as available.

## Consultation booking
Every "Book a consultation" button goes to `/book`: choose a service, a calendar date, an open time slot, give name/email/phone and an optional short message (max 300 characters). Times are **Africa/Accra**. Default calendar: Monday–Saturday, 09:00–17:00, 30-minute slots, Sunday closed; editable under Admin → Bookings.

## Tone and voice
- Confident, warm, concrete, African-business friendly. Short sentences. Plain English. Strategy before tactics ("strategy, systems, skills and responsible practice").
- Headlines are short and punchy ("Beyond marketing.", "Let's plot your route."). The last word of many headlines animates in orange.
- Travel / flight metaphor runs through the brand: a paper plane in the hero, boarding-pass course tickets, "plot your route".
- Honest labelling: images are AI-generated and tagged "Illustrative · AI-generated"; case studies are concept mockups until real work is approved. Placeholders such as `[email address — to be provided]` are **intentional** until the client fills them in the admin. Render them as an orange dashed "placeholder" pill, never fake real details.
- Currency is GHS. Locale for dates is `en-GB`.

## Out of scope (do not add unless asked)
Payments or online checkout, e-mail sending from forms (the contact and booking forms only **save** records; the UI says so), multi-language, blog, user accounts for the public, analytics integrations.
