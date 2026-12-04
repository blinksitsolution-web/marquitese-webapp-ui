// Section-by-section editor schema for the 8 landing pages.
// Field types: text, textarea, image, images, link, list, cards, number, icon, select.
const T = (k, label, extra) => ({ k, label, type: 'text', ...extra })
const A = (k, label, extra) => ({ k, label, type: 'textarea', ...extra })
const I = (k, label = 'Image', extra) => ({ k, label, type: 'image', ...extra })
const L = (k, label) => ({ k, label, type: 'link' })
const LIST = (k, label, extra) => ({ k, label, type: 'list', ...extra })
const CARDS = (k, label, fields, extra) => ({ k, label, type: 'cards', fields, ...extra })
const ACCENT = 'The last word animates in orange.'
const cta = (base) => ({ id: 'cta', label: 'Call to action', icon: 'Megaphone', path: [...base, 'cta'], hideable: true, fields: [T('title', 'Heading'), A('text', 'Text')] })

export const ROUTES = [
  { to: '/', label: 'Home' }, { to: '/about', label: 'About' }, { to: '/services', label: 'Services' }, { to: '/academy', label: 'Academy' },
  { to: '/cybersecurity', label: 'Cybersecurity' }, { to: '/book', label: 'Book a consultation' }, { to: '/contact', label: 'Contact' },
]

export function getPages(c) {
  const P = (id) => ['pages', id]
  const pages = [
    { id: 'home', name: 'Home', route: '/', icon: 'House', sections: [
      { id: 'hero', label: 'Hero', icon: 'Sparkles', path: [...P('home'), 'hero'], fields: [T('eyebrow', 'Eyebrow'), T('title', 'Headline', { hint: ACCENT, big: true }), A('text', 'Subheading'), L('cta1', 'Primary button'), L('cta2', 'Secondary button'), I('image', 'Background image'), LIST('chips', 'Floating chips')] },
      { id: 'marquee', label: 'Marquee strip', icon: 'Type', path: [...P('home'), 'marquee'], hideable: true, fields: [LIST('items', 'Strip items (leave empty to show the service names)')] },
      { id: 'units', label: 'Business units bento', icon: 'LayoutGrid', path: [...P('home'), 'units'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), A('text', 'Intro text'), T('tagline', 'Tagline card'), T('taglineNote', 'Tagline note'),
        CARDS('units', 'Unit cards', [T('name', 'Name'), T('status', 'Status badge'), A('summary', 'Card text'), I('img', 'Card image')], { abs: ['units'], title: 'name', fixed: true }),
        CARDS('stats', 'Counters', [{ k: 'n', label: 'Number', type: 'number' }, T('label', 'Label')], { title: 'label', blank: { n: 0, label: 'New counter' } })] },
      { id: 'services', label: 'Services list', icon: 'ListChecks', path: [...P('home'), 'services'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), L('cta', 'Button')], more: { to: '/admin/services', label: 'Edit the services themselves' } },
      { id: 'approach', label: 'How we think', icon: 'Compass', path: [...P('home'), 'approach'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), A('text', 'Text'), I('image', 'Image'), T('quote', 'Floating quote'),
        CARDS('steps', 'Steps', [{ k: 'icon', label: 'Icon', type: 'icon' }, T('t', 'Title'), A('d', 'Description')], { title: 't', blank: { icon: 'Sparkles', t: 'New step', d: '' } })] },
      { id: 'academy', label: 'Academy teaser', icon: 'GraduationCap', path: [...P('home'), 'academy'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), L('cta', 'Button')], more: { to: '/admin/academy', label: 'Edit courses & tickets' } },
      { id: 'work', label: 'Selected work', icon: 'BriefcaseBusiness', path: [...P('home'), 'work'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), A('text', 'Text')], more: { to: '/admin/case-studies', label: 'Edit case studies & testimonial' } },
      cta(P('home')),
    ] },
    { id: 'about', name: 'About', route: '/about', icon: 'Info', sections: [
      { id: 'hero', label: 'Hero & name cycler', icon: 'Sparkles', path: [...P('about'), 'hero'], fields: [T('eyebrow', 'Eyebrow'), T('prefix', 'Headline prefix'), LIST('names', 'Names that cycle (last one lands)'), A('text', 'Intro text')] },
      { id: 'banner', label: 'Banner', icon: 'Image', path: [...P('about'), 'banner'], hideable: true, fields: [I('image', 'Banner image'), T('established', 'Established'), T('adopted', 'Marqetise brand adopted')] },
      { id: 'vision', label: 'Vision, mission & positioning', icon: 'Eye', path: [...P('about'), 'vision'], hideable: true, fields: [A('vision', 'Vision'), A('mission', 'Mission'), A('positioning', 'Brand positioning'), A('principle', 'Distinguishing principle')] },
      { id: 'timeline', label: 'Journey timeline', icon: 'Route', path: [...P('about'), 'timeline'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), CARDS('timeline', 'Milestones', [T('date', 'Date'), T('name', 'Name'), A('text', 'Text')], { abs: ['timeline'], title: 'name', blank: { date: '', name: 'New milestone', text: '' } })] },
      { id: 'values', label: 'Core values', icon: 'Gem', path: [...P('about'), 'values'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), CARDS('values', 'Values', [{ k: 'icon', label: 'Icon', type: 'icon' }, T('name', 'Value'), A('text', 'Text')], { abs: ['values'], title: 'name', blank: { icon: 'Sparkles', name: 'New value', text: '' } })] },
      { id: 'priorities', label: 'Unit priorities', icon: 'Target', path: [...P('about'), 'priorities'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), A('text', 'Text'), CARDS('units', 'Units', [T('name', 'Name'), T('status', 'Status'), A('focus', 'Focus')], { abs: ['units'], title: 'name', fixed: true })] },
      { id: 'team', label: 'Team', icon: 'Users', path: [...P('about'), 'team'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), A('text', 'Text')], more: { to: '/admin/team', label: 'Edit team members' } },
      cta(P('about')),
    ] },
    { id: 'services', name: 'Services', route: '/services', icon: 'Megaphone', sections: [
      { id: 'hero', label: 'Hero', icon: 'Sparkles', path: [...P('services'), 'hero'], fields: [T('eyebrow', 'Eyebrow'), T('title', 'Headline', { hint: ACCENT, big: true }), A('text', 'Text'), I('image', 'Hero visual'), LIST('chips', 'Floating chips')] },
      { id: 'svc-' + (c.services[0]?.slug || ''), label: 'Service details', icon: 'ListChecks', path: [...P('services')], fields: [T('detailCta', 'Button under each service')], more: { to: '/admin/services', label: 'Edit the six services' } },
      cta(P('services')),
    ] },
    { id: 'academy', name: 'Academy', route: '/academy', icon: 'GraduationCap', sections: [
      { id: 'hero', label: 'Hero', icon: 'Sparkles', path: [...P('academy'), 'hero'], fields: [T('eyebrow', 'Eyebrow'), T('title', 'Headline', { hint: ACCENT, big: true }), A('text', 'Text'), I('image', 'Hero visual'), LIST('chips', 'Floating chips'), T('cta', 'Button label')] },
      { id: 'banner', label: 'Banner & stats', icon: 'Image', path: [...P('academy'), 'banner'], hideable: true, fields: [I('image', 'Banner image'), CARDS('stats', 'Stats', [T('v', 'Value'), T('label', 'Label')], { title: 'label', blank: { v: '0', label: 'New stat' } })] },
      { id: 'courses', label: 'Course tickets', icon: 'Ticket', path: [...P('academy'), 'courses'], fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading')], more: { to: '/admin/academy', label: 'Edit courses' } },
      { id: 'why', label: 'Learn by doing', icon: 'Wrench', path: [...P('academy'), 'why'], hideable: true, fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), A('text', 'Text'), CARDS('feats', 'Feature cards', [{ k: 'icon', label: 'Icon', type: 'icon' }, T('t', 'Title'), A('d', 'Description')], { title: 't', blank: { icon: 'Sparkles', t: 'New feature', d: '' } })] },
      { id: 'gallery', label: 'Gallery', icon: 'Images', path: [...P('academy'), 'gallery'], hideable: true, fields: [{ k: 'images', label: 'Gallery images', type: 'images' }, T('placeholder', 'Classroom photo placeholder')] },
      cta(P('academy')),
    ] },
    ...c.courses.map((k, i) => ({
      id: 'course-' + k.slug, name: k.title, route: '/academy/' + k.slug, icon: 'BookOpen', course: i, sections: [
        { id: 'hero', label: 'Course hero', icon: 'Sparkles', path: ['courses', i], fields: [T('title', 'Course title', { big: true }), T('code', 'Ticket code'), A('purpose', 'Purpose'), T('price', 'Price'), T('duration', 'Duration'), T('delivery', 'Mode / delivery'), I('img', 'Course image')] },
        { id: 'curriculum', label: 'Curriculum', icon: 'ListOrdered', path: ['courses', i], fields: [{ k: 'unitLabel', label: 'Unit label', type: 'select', options: ['Week', 'Part', 'Module', 'Day'] }], more: { to: '/admin/academy/' + k.slug, label: `Edit ${k.modules.length} ${k.unitLabel.toLowerCase()}s & cohorts` } },
        { id: 'curriculum', label: 'Enrol card (shared)', icon: 'Ticket', path: ['pages', 'course'], fields: [T('enrolCta', 'Enrol button')] },
        { id: 'cta', label: 'Call to action (shared)', icon: 'Megaphone', path: ['pages', 'course', 'cta'], hideable: true, fields: [T('title', 'Heading'), A('text', 'Text')] },
      ],
    })),
    { id: 'cyber', name: 'Cybersecurity', route: '/cybersecurity', icon: 'ShieldCheck', sections: [
      { id: 'hero', label: 'Hero', icon: 'Sparkles', path: [...P('cyber'), 'hero'], fields: [T('badge', 'Status badge'), T('title', 'Headline', { big: true }), A('text', 'Text'), A('note', 'Note'), I('image', 'Background image')] },
      { id: 'stages', label: 'Build stages', icon: 'Route', path: [...P('cyber'), 'stages'], fields: [T('eyebrow', 'Eyebrow'), T('title', 'Heading'), CARDS('items', 'Stages', [{ k: 'icon', label: 'Icon', type: 'icon' }, T('t', 'Title'), A('d', 'Description'), { k: 's', label: 'Timing', type: 'select', options: ['Now', 'Next', 'Later'] }], { title: 't', blank: { icon: 'Sparkles', t: 'New stage', d: '', s: 'Later' } })] },
      { id: 'waitlist', label: 'Waitlist form', icon: 'Bell', path: [...P('cyber'), 'waitlist'], fields: [T('title', 'Heading'), A('text', 'Text'), T('button', 'Button label')], more: { to: '/admin/submissions', label: 'View waitlist sign-ups' } },
    ] },
    { id: 'contact', name: 'Contact', route: '/contact', icon: 'Mail', sections: [
      { id: 'hero', label: 'Hero', icon: 'Sparkles', path: [...P('contact'), 'hero'], fields: [T('eyebrow', 'Eyebrow'), T('title', 'Headline', { hint: ACCENT, big: true }), A('text', 'Text')] },
      { id: 'form', label: 'Contact form', icon: 'Send', path: [...P('contact'), 'form'], fields: [LIST('interests', 'Interest chips'), T('button', 'Button label'), A('note', 'Note under the form')], more: { to: '/admin/submissions', label: 'Open the inbox' } },
      { id: 'details', label: 'Contact details', icon: 'Phone', path: ['settings', 'contact'], fields: [T('email', 'Email'), T('phone', 'Phone / WhatsApp'), T('location', 'Location'), T('hours', 'Business hours')] },
      { id: 'map', label: 'Map', icon: 'MapPin', path: [...P('contact'), 'map'], fields: [T('label', 'Map label')] },
    ] },
  ]
  return pages
}

// Counts placeholder strings ("… to be provided" or empty fields) in a value.
export function countPh(v) {
  if (v == null) return 0
  if (typeof v === 'string') return /to be provided/i.test(v) ? 1 : 0
  if (Array.isArray(v)) return v.reduce((n, x) => n + countPh(x), 0)
  if (typeof v === 'object') return Object.values(v).reduce((n, x) => n + countPh(x), 0)
  return 0
}
