// Demo data for the admin UI only (clearly labelled "Demo data" in the interface).
import { addDays, DEFAULT_BOOKING, nextOpenDate, weekdayIndex } from '../booking/schedule.js'

const iso = (daysAgo, h = 10, m = 0) => { const d = new Date(); d.setDate(d.getDate() - daysAgo); d.setHours(h, m, 0, 0); return d.toISOString() }

function sampleDay(offsetWeeks, weekday) {
  let isoDate = nextOpenDate(DEFAULT_BOOKING)
  while (weekdayIndex(isoDate) !== weekday) isoDate = addDays(isoDate, 1)
  return addDays(isoDate, offsetWeeks * 7)
}

export const DEMO_BOOKINGS = [
  { id: 'b1', demo: true, serviceSlug: 'social', serviceTitle: 'Social media strategy and management', date: sampleDay(0, 2), time: '10:00', duration: 30, status: 'pending', name: 'Ama Mensah', email: 'ama.mensah@example.com', phone: '+233 20 000 0001', message: 'Sample booking for a content-planning conversation.', createdAt: iso(0, 9, 5) },
  { id: 'b2', demo: true, serviceSlug: 'brand', serviceTitle: 'Brand strategy and identity', date: sampleDay(0, 4), time: '14:00', duration: 30, status: 'confirmed', name: 'Kwame Boateng', email: 'kwame.b@example.com', phone: '+233 24 000 0002', message: 'Sample booking. This slot stays taken until it is cancelled.', createdAt: iso(1, 11, 20) },
]

export const DEMO_SUBMISSIONS = [
  { id: 'd1', demo: true, type: 'contact', date: iso(0, 9, 12), status: 'New', name: 'Ama Mensah', email: 'ama.mensah@example.com', phone: '+233 20 000 0001', company: 'Mensah Bakes', interest: 'Digital Growth', message: 'Hi, we run a small bakery in Osu and want help planning our Instagram and TikTok content for the festive season. Could we book a consultation next week?' },
  { id: 'd2', demo: true, type: 'contact', date: iso(0, 8, 40), status: 'New', name: 'Kwame Boateng', email: 'kwame.b@example.com', phone: '+233 24 000 0002', company: '', interest: 'Academy', message: 'When does the next Digital Marketing Starter’s Class cohort begin, and is the online option live or recorded?' },
  { id: 'd3', demo: true, type: 'waitlist', date: iso(1, 16, 5), status: 'New', name: 'Efua Asante', email: 'efua.asante@example.com', interest: 'Cybersecurity' },
  { id: 'd4', demo: true, type: 'contact', date: iso(1, 11, 30), status: 'Read', name: 'Yaw Owusu', email: 'yaw@example.com', phone: '', company: 'Owusu Logistics', interest: 'Digital Growth', message: 'Looking for support with LinkedIn advertising for B2B leads. What does your process look like?' },
  { id: 'd5', demo: true, type: 'waitlist', date: iso(2, 14, 22), status: 'Read', name: 'Abena Darko', email: 'abena.d@example.com', interest: 'Cybersecurity' },
  { id: 'd6', demo: true, type: 'contact', date: iso(3, 10, 2), status: 'Replied', name: 'Kofi Adjei', email: 'kofi.adjei@example.com', phone: '+233 27 000 0006', company: 'Adjei Studio', interest: 'Workshop', message: 'We’d like a content creation workshop for our team of six. Do you run sessions on-site?' },
  { id: 'd7', demo: true, type: 'contact', date: iso(4, 15, 45), status: 'Replied', name: 'Akosua Frimpong', email: 'akosua.f@example.com', phone: '', company: '', interest: 'Academy', message: 'Interested in the Storytelling Content Creation course. Is it suitable for complete beginners?' },
  { id: 'd8', demo: true, type: 'waitlist', date: iso(5, 9, 18), status: 'Read', name: 'Nana Agyeman', email: 'nana.agyeman@example.com', interest: 'Cybersecurity' },
  { id: 'd9', demo: true, type: 'waitlist', date: iso(6, 19, 3), status: 'Read', name: 'Esi Quaye', email: 'esi.q@example.com', interest: 'Cybersecurity' },
  { id: 'd10', demo: true, type: 'contact', date: iso(8, 12, 0), status: 'Archived', name: 'Selorm Kpodo', email: 'selorm@example.com', phone: '', company: 'Kpodo Fashion', interest: 'Digital Growth', message: 'Can you help us refresh our brand identity before a product launch?' },
  { id: 'd11', demo: true, type: 'waitlist', date: iso(9, 8, 50), status: 'Read', name: 'Kojo Antwi', email: 'kojo.antwi@example.com', interest: 'Cybersecurity' },
]

export const DEMO_USERS = [
  { id: 'u1', name: 'James Ackah', email: 'james@marqetise.example', role: 'Owner', status: 'Active', last: iso(0, 9, 0), you: true },
  { id: 'u2', name: 'Content editor', email: 'editor@example.com', role: 'Editor', status: 'Active', last: iso(1, 14, 0), demo: true },
  { id: 'u3', name: 'Academy coordinator', email: 'academy@example.com', role: 'Editor', status: 'Invited', last: '', demo: true },
  { id: 'u4', name: 'Client reviewer', email: 'review@example.com', role: 'Viewer', status: 'Active', last: iso(4, 11, 0), demo: true },
]

export const ROLES = [
  { name: 'Owner', desc: 'Full access, billing and ownership transfer.', perms: ['content', 'publish', 'media', 'submissions', 'settings', 'users'] },
  { name: 'Admin', desc: 'Everything except ownership.', perms: ['content', 'publish', 'media', 'submissions', 'settings', 'users'] },
  { name: 'Editor', desc: 'Edit content and media; publishing needs approval.', perms: ['content', 'media', 'submissions'] },
  { name: 'Viewer', desc: 'Read-only access to content and inbox.', perms: ['submissions'] },
]
export const PERMS = [
  { k: 'content', t: 'Edit pages & content' }, { k: 'publish', t: 'Publish to live site' }, { k: 'media', t: 'Upload & manage media' },
  { k: 'submissions', t: 'View submissions' }, { k: 'settings', t: 'Change site settings' }, { k: 'users', t: 'Manage users & roles' },
]

export const SEED_ACTIVITY = [
  { id: 'a1', at: iso(0, 7, 55), who: 'System', action: 'Imported', target: 'Site copy from the Marqetise content document' },
  { id: 'a2', at: iso(0, 7, 50), who: 'System', action: 'Created', target: '8 landing pages (Home → Contact)' },
  { id: 'a3', at: iso(0, 7, 45), who: 'System', action: 'Uploaded', target: '14 illustrative images + 4 logo files' },
]
