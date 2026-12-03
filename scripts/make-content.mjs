// One-off: builds src/content/content.json (the single shared content store) from the original data.js + page copy.
import fs from 'fs'
import * as d from './data.js'
const media = JSON.parse(fs.readFileSync('/tmp/media.json', 'utf8'))
const alts = {
  '/img/about-team.webp': 'Illustrative: a creative team collaborating around a storyboard wall',
  '/img/academy-class.webp': 'Illustrative: learners working together on laptops with a facilitator',
  '/img/case-1.webp': 'Concept mockup: social content system',
  '/img/case-2.webp': 'Concept mockup: brand identity and website copy',
  '/img/course-dm.webp': 'Illustrative: a learner designing on a laptop',
  '/img/course-story.webp': 'Illustrative: filming a storyteller with a smartphone',
  '/img/cyber.webp': 'Illustrative: a glass shield with a padlock',
  '/img/hero.webp': 'Illustrative: a creator filming with a smartphone gimbal',
  '/img/svc-ads.webp': 'Illustrative: 3D advertising and growth elements',
  '/img/svc-brand.webp': 'Illustrative: brand identity swatches and logo sketches',
  '/img/svc-campaigns.webp': 'Illustrative: campaign dashboards and growth charts',
  '/img/svc-content.webp': 'Illustrative: a content creator recording a video',
  '/img/svc-social.webp': 'Illustrative: social media posts and engagement',
  '/img/svc-workshops.webp': 'Illustrative: a hands-on digital marketing workshop',
  '/logo.png': 'Marqetise logo', '/logo-white.png': 'Marqetise logo (white)', '/mark.png': 'Marqetise plane-and-target mark', '/favicon.png': 'Marqetise favicon',
}
const ph = (s) => `[${s} — to be provided]`
const content = {
  version: 1,
  brand: { ...d.brand },
  settings: {
    siteName: 'Marqetise', tagline: d.brand.tagline,
    contact: { email: d.contact.email, phone: d.contact.phone, location: d.contact.location, hours: d.contact.hours },
    socials: d.contact.socials.map((name) => ({ name, url: '' })),
    seo: {
      title: 'Marqetise — Beyond Marketing',
      description: 'Marqetise — a storytelling-led digital solutions company. Digital Growth, Academy and Cybersecurity. Beyond Marketing.',
      ogImage: '/img/hero.webp', keywords: 'digital marketing Ghana, social media management, brand strategy, digital skills training, Marqetise Academy',
    },
    colors: { primary: '#113DA5', accent: '#F36409' },
    nav: [
      { label: 'About', to: '/about', badge: '', visible: true },
      { label: 'Services', to: '/services', badge: '', visible: true },
      { label: 'Academy', to: '/academy', badge: '', visible: true },
      { label: 'Cybersecurity', to: '/cybersecurity', badge: 'Soon', visible: true },
      { label: 'Contact', to: '/contact', badge: '', visible: true },
    ],
    navCta: { label: 'Book a consultation', to: '/contact' },
    footerNote: 'Images marked “Illustrative” are AI-generated and do not depict Marqetise staff or clients.',
  },
  units: d.units, timeline: d.timeline, values: d.values, services: d.services,
  courses: d.courses.map((c) => ({ ...c, cohorts: [{ id: c.code + '-1', name: 'Next cohort', start: '', end: '', mode: c.delivery, seats: '', status: 'Planning' }] })),
  team: [1, 2, 3, 4].map((n) => ({ id: 't' + n, name: '', role: '', photo: '', bio: '', visible: true })),
  testimonials: [{ id: 'q1', quote: '', name: '', role: '', company: '', published: true }],
  caseStudies: [
    { id: 'cs1', title: 'Social content system', tag: 'Social media · Content', img: '/img/case-1.webp', client: '', brief: '', results: '', concept: true, status: 'Published' },
    { id: 'cs2', title: 'Brand identity & website copy', tag: 'Brand · Copywriting', img: '/img/case-2.webp', client: '', brief: '', results: '', concept: true, status: 'Published' },
  ],
  media: media.map((m) => ({ id: m.src, src: m.src, name: m.src.split('/').pop(), alt: alts[m.src] || '', w: m.w, h: m.h, kb: m.kb, kind: m.src.startsWith('/img/') ? 'Illustration' : 'Logo', generated: m.src.startsWith('/img/') })),
  pages: {
    home: {
      hero: { eyebrow: 'Storytelling-led digital solutions · Ghana', title: 'Beyond marketing.', text: 'We help businesses grow, equip people with practical digital skills, and build the capabilities to navigate digital risk.', image: '/img/hero.webp', cta1: { label: 'Book a consultation', to: '/contact' }, cta2: { label: 'Explore the Academy', to: '/academy' }, chips: ['Strategy', 'Systems', 'Skills', 'Responsible practice'] },
      units: { eyebrow: 'Three business units · one direction', title: 'Growth, skills and safety — under one roof.', text: d.brand.principle, tagline: 'Beyond Marketing.', taglineNote: 'Our tagline — and the way we work.', stats: [{ n: 3, label: 'Business units' }, { n: 6, label: 'Service areas' }, { n: 2, label: 'Academy courses' }, { n: 8, label: 'Weeks in the Starter’s Class' }] },
      services: { eyebrow: '(01) Digital Growth services', title: 'Six ways we move a brand forward.', cta: { label: 'All services', to: '/services' } },
      approach: { eyebrow: 'How we think', title: 'Storytelling first. Outcomes always.', text: 'We consider the strategy, systems, skills and responsible practices needed to achieve meaningful outcomes.', image: '/img/about-team.webp', quote: 'Look beyond individual deliverables.', steps: [
        { icon: 'Compass', t: 'Strategy', d: 'Positioning, messaging and platform choices before a single post goes out.' },
        { icon: 'Layers', t: 'Systems', d: 'Calendars, reporting and processes that make growth predictable.' },
        { icon: 'GraduationCap', t: 'Skills', d: 'Practical training so teams and learners can keep the momentum.' },
        { icon: 'ShieldCheck', t: 'Responsible practice', d: 'Honest communication and safer digital habits, built in from the start.' }] },
      academy: { eyebrow: '(02) Marqetise Academy', title: 'Your boarding pass to practical digital skills.', cta: { label: 'All courses', to: '/academy' } },
      work: { eyebrow: 'Selected work', title: 'Case studies, coming in to land.', text: 'Real client results will appear here once approved for publication. The visuals below are concept mockups.' },
      cta: { title: 'Let’s take your brand beyond marketing.', text: 'Tell us where you want to grow — strategy, content, ads or skills — and we’ll map the route.' },
    },
    about: {
      hero: { eyebrow: 'About Marqetise', prefix: 'We’re', names: ['DigiGrowth Hub', 'Alira Digital', 'Akéya Digital', 'marqetise'], text: d.brand.about },
      banner: { image: '/img/about-team.webp', established: '19 March 2025', adopted: 'September 2025' },
      vision: { vision: d.brand.vision, mission: d.brand.mission, positioning: d.brand.positioning, principle: d.brand.principle },
      timeline: { eyebrow: 'Our journey', title: 'Four names. One flight path.' },
      values: { eyebrow: 'Core values', title: 'Six values on every flight.' },
      priorities: { eyebrow: 'Where we’re focused', title: 'Priorities for each unit.', text: d.brand.ambition },
      team: { eyebrow: 'The team', title: 'The people behind the plane.', text: 'Team profiles will be added once names, roles and photos are approved.' },
      cta: { title: 'Let’s take your brand beyond marketing.', text: 'Tell us where you want to grow — strategy, content, ads or skills — and we’ll map the route.' },
    },
    services: {
      hero: { eyebrow: 'Marqetise Digital Growth', title: 'Services that go beyond marketing.', text: d.units[0].desc + ' Strategy, content and campaigns — built around the story your brand needs to tell.', image: '/img/svc-ads.webp', chips: ['Meta · Google · LinkedIn · TikTok', 'Storytelling-led'] },
      detailCta: 'Talk to us about this',
      cta: { title: 'Not sure where to start?', text: 'Book a consultation and we’ll look at your brand, channels and goals together.' },
    },
    academy: {
      hero: { eyebrow: 'Marqetise Academy', title: 'Practical digital skills, ready for take-off.', text: d.units[1].desc + ' ' + d.units[1].focus, image: '/img/course-dm.webp', chips: ['In-person & online', 'Now enrolling'], cta: 'See courses' },
      banner: { image: '/img/academy-class.webp', stats: [{ v: '2', label: 'Courses' }, { v: '13', label: 'Modules in total' }, { v: 'Hybrid', label: 'In-person & online' }] },
      courses: { eyebrow: 'Choose your flight', title: 'Two courses. Tap a ticket to board.' },
      why: { eyebrow: 'Learn by doing', title: 'Every module ends in something you can show.', text: 'From a branded content pack to a live ad setup demo, a sample report and a portfolio presentation — the curriculum is built around practicals.', feats: [
        { icon: 'MonitorPlay', t: 'In-person & online', d: 'The Starter’s Class runs in-person and online; Storytelling is hybrid.' },
        { icon: 'Clapperboard', t: 'Phone-first production', d: 'Smartphone videography, lighting, audio and CapCut editing.' },
        { icon: 'ChartNoAxesCombined', t: 'Ads & analytics', d: 'Meta ads structure, insights and monthly reporting.' },
        { icon: 'BadgeCheck', t: 'Career ready', d: 'Portfolio building, client management, pricing and a mock interview.' }] },
      gallery: { images: ['/img/course-dm.webp', '/img/course-story.webp'], placeholder: 'Real Academy photos to be provided' },
      cta: { title: 'Ready to board?', text: 'Send us a message to reserve your seat in the next cohort.' },
    },
    course: { enrolCta: 'Reserve a seat', cta: { title: 'Questions about this course?', text: 'Message us and we’ll help you pick the right course for where you are.' } },
    cyber: {
      hero: { badge: 'In development', title: 'Marqetise Cybersecurity', text: d.units[2].desc, note: d.units[2].focus, image: '/img/cyber.webp' },
      stages: { eyebrow: 'How it’s being built', title: 'Progressively, and honestly.', items: [
        { icon: 'BookOpen', t: 'Building competence', d: 'Developing the knowledge and experience needed to deliver responsibly.', s: 'Now' },
        { icon: 'Radar', t: 'Validating demand', d: 'Understanding what businesses and individuals need around digital safety and cybersecurity awareness.', s: 'Now' },
        { icon: 'ShieldCheck', t: 'Governance, risk & compliance', d: 'Appropriate GRC support — introduced in later stages, only when demand and delivery capacity are established.', s: 'Later' }] },
      waitlist: { title: 'Join the waitlist', text: 'Be the first to hear when awareness sessions and services open.', button: 'Notify me' },
    },
    contact: {
      hero: { eyebrow: 'Contact', title: 'Let’s plot your route.', text: 'Tell us about your brand, your goals or the course you’re interested in. We’ll get back to you.' },
      form: { interests: ['Digital Growth', 'Academy', 'Cybersecurity', 'Workshop'], button: 'Send message', note: 'Messages are saved to the admin inbox in this browser (demo) — not emailed yet.' },
      map: { label: 'Map — location to be provided' },
    },
  },
}
fs.writeFileSync(new URL('../src/content/content.json', import.meta.url), JSON.stringify(content, null, 2))
console.log('ok', JSON.stringify(content).length)
