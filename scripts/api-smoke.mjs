import { addDays, nextOpenDate, weekdayIndex } from '../src/booking/schedule.js'

const base = process.env.API_URL || 'http://127.0.0.1:8099'
const SMOKE_EMAIL = (process.env.SMOKE_EMAIL || '').trim()
const SMOKE_PASSWORD = process.env.SMOKE_PASSWORD || ''
if (!SMOKE_EMAIL || !SMOKE_PASSWORD) {
  console.error('api smoke: SMOKE_EMAIL and SMOKE_PASSWORD are required.')
  console.error('  export SMOKE_EMAIL="james@marqetise.example"')
  console.error('  export SMOKE_PASSWORD="<the owner password you set after seeding>"')
  console.error('  See README "Set the owner password" and "Run the API on this machine".')
  process.exit(1)
}
let jar = new Map()

function store(res) {
  const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
  for (const raw of list) {
    const pair = raw.split(';')[0]
    const i = pair.indexOf('=')
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim())
  }
}

async function req(method, path, { body, form, csrf, ok = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (jar.size) headers.Cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ')
  if (csrf) headers['X-CSRF-Token'] = csrf
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const res = await fetch(base + path, { method, headers, body: payload })
  store(res)
  const text = await res.text()
  let data = {}
  try { data = text ? JSON.parse(text) : {} } catch { data = { error: text.slice(0, 240) } }
  if (ok && !res.ok) {
    throw new Error(`${method} ${path} → ${res.status} ${data.error || text.slice(0, 180)}`)
  }
  return { status: res.status, data }
}

const health = await req('GET', '/health')
if (health.data.mode !== 'production') throw new Error('health')
const content = await req('GET', '/content')
if (content.data.content.pages.home.hero.title !== 'Beyond marketing.') throw new Error('hero ' + content.data.content.pages.home.hero.title)
if (content.data.content.services.length !== 6) throw new Error('services')
const course = content.data.content.courses.find((c) => c.slug === 'digital-marketing-starters-class')
if (!course || course.price !== 'GHS 1,200' || course.modules.length !== 8) throw new Error('course shape')
if (course.modules[0].items.length < 4) throw new Error('curriculum')
if (content.data.content.pages.services.detailCta !== 'Talk to us about this') throw new Error('detailCta')
if (content.data.content.team.length !== 4) throw new Error('team')

const noCsrf = await req('POST', '/auth/login', { body: { email: SMOKE_EMAIL, password: 'x' }, ok: false })
if (noCsrf.status !== 403) throw new Error('expected csrf 403, got ' + noCsrf.status)

const csrf = (await req('GET', '/auth/csrf')).data.token
const bad = await req('POST', '/auth/login', { body: { email: SMOKE_EMAIL, password: 'nope' }, csrf, ok: false })
if (bad.status !== 401) throw new Error('expected 401')

const login = await req('POST', '/auth/login', { body: { email: SMOKE_EMAIL, password: SMOKE_PASSWORD }, csrf })
if (login.data.user.role !== 'Owner') throw new Error('role')

const priced = await req('PUT', '/courses/digital-marketing-starters-class', { body: { price: 'GHS 999' }, csrf })
if (priced.data.course.price !== 'GHS 999') throw new Error('price update')
if (priced.data.course.modules.length !== 8) throw new Error('modules dropped')
const draft = await req('GET', '/content/draft')
const draftCourse = draft.data.content.courses.find((c) => c.slug === 'digital-marketing-starters-class')
if (draftCourse.price !== 'GHS 999') throw new Error('draft price')
const still = await req('GET', '/content')
if (still.data.content.courses.find((c) => c.slug === 'digital-marketing-starters-class').price !== 'GHS 1,200') throw new Error('published changed early')

await req('POST', '/content/publish', { csrf })
const live = await req('GET', '/content')
if (live.data.content.courses.find((c) => c.slug === 'digital-marketing-starters-class').price !== 'GHS 999') throw new Error('publish price')

const sub = await req('POST', '/submissions', { csrf, body: { type: 'contact', name: 'API Visitor', email: 'api@example.com', interest: 'Academy', message: 'From the smoke test' } })
if (sub.data.submission.demo !== false) throw new Error('demo flag')
const inbox = await req('GET', '/submissions')
if (!inbox.data.submissions.some((s) => s.email === 'api@example.com')) throw new Error('inbox')
await req('PATCH', '/submissions/' + sub.data.submission.id, { csrf, body: { status: 'Read' } })

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
const form = new FormData()
form.append('file', new Blob([png], { type: 'image/png' }), 'pixel.png')
const uploaded = await req('POST', '/media/upload', { form, csrf })
if (!uploaded.data.media.src.includes('/api/uploads/')) throw new Error('upload src ' + uploaded.data.media.src)
if (uploaded.data.media.w !== 1) throw new Error('upload size')

const heroDoc = draft.data.content
heroDoc.pages.home.hero.title = 'API takeoff.'
heroDoc.courses = live.data.content.courses
await req('PUT', '/content/draft', { csrf, body: { content: heroDoc } })
await req('POST', '/content/publish', { csrf })
const after = await req('GET', '/content')
if (after.data.content.pages.home.hero.title !== 'API takeoff.') throw new Error('hero publish')

// no-op password check (same value) — proves the endpoint works without changing anything
await req('POST', '/auth/password', { csrf, body: { current: SMOKE_PASSWORD, next: SMOKE_PASSWORD } })
await req('POST', '/content/reset', { csrf })
const restored = await req('GET', '/content')
if (restored.data.content.pages.home.hero.title !== 'Beyond marketing.') throw new Error('reset hero')
if (restored.data.content.courses[0].price !== 'GHS 1,200') throw new Error('reset price')

const svc = await req('POST', '/services', { csrf, body: { title: 'Smoke service', blurb: 'Temporary', items: ['One'] } })
if (svc.data.service.slug !== 'smoke-service') throw new Error('service slug')
await req('DELETE', '/services/smoke-service', { csrf })

const day = nextOpenDate()
const open = await req('GET', '/booking/availability?date=' + day)
if (open.data.settings.timezone !== 'Africa/Accra') throw new Error('timezone')
if (!open.data.slots.some((s) => s.time === '11:00' && s.available)) throw new Error('11:00 should be free')
const noToken = await req('POST', '/bookings', { body: { service: 'social', date: day, time: '11:00', name: 'API Visitor', email: 'api@example.com', phone: '+233 20 000 0100' }, csrf: '', ok: false })
if (noToken.status !== 403) throw new Error('booking csrf ' + noToken.status)
const booked = await req('POST', '/bookings', { csrf, body: { service: 'social', date: day, time: '11:00', name: 'API Visitor', email: 'api@example.com', phone: '+233 20 000 0100', message: 'Smoke booking' } })
if (booked.data.booking.status !== 'pending' || booked.data.booking.serviceTitle !== 'Social media strategy and management') throw new Error('booking create')
const clash = await req('POST', '/bookings', { csrf, body: { service: 'brand', date: day, time: '11:00', name: 'API Visitor', email: 'api@example.com', phone: '+233 20 000 0100' }, ok: false })
if (clash.status !== 409) throw new Error('expected 409, got ' + clash.status)
let sunday = day
while (weekdayIndex(sunday) !== 0) sunday = addDays(sunday, 1)
const shut = await req('POST', '/bookings', { csrf, body: { service: 'social', date: sunday, time: '11:00', name: 'API Visitor', email: 'api@example.com', phone: '1' }, ok: false })
if (shut.status !== 422) throw new Error('sunday ' + shut.status)
const listed = await req('GET', '/bookings')
if (!listed.data.bookings.some((b) => b.email === 'api@example.com')) throw new Error('booking list')
await req('PATCH', '/bookings/' + booked.data.booking.id, { csrf, body: { status: 'confirmed' } })
const taken = await req('GET', '/booking/availability?date=' + day)
if (taken.data.slots.find((s) => s.time === '11:00').available) throw new Error('confirmed slot still open')
await req('PATCH', '/bookings/' + booked.data.booking.id, { csrf, body: { status: 'cancelled' } })
const freed = await req('GET', '/booking/availability?date=' + day)
if (!freed.data.slots.find((s) => s.time === '11:00').available) throw new Error('cancelled slot still taken')

console.log('api smoke: ok')
