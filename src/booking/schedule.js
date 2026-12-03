// Shared booking rules for the demo store and the public form.
// The PHP API (api/src/Bookings.php) enforces the same rules on the server.

export const DEFAULT_BOOKING = {
  timezone: 'Africa/Accra',
  slotMinutes: 30,
  dayStart: '09:00',
  dayEnd: '17:00',
  workingDays: [1, 2, 3, 4, 5, 6],
  serviceSlugs: [],
  blockedDates: [],
}

export const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed']
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function accraParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Accra',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type) => parts.find((p) => p.type === type)?.value || ''
  let hour = get('hour')
  if (hour === '24') hour = '00'
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${hour.padStart(2, '0').slice(-2)}:${get('minute').padStart(2, '0').slice(-2)}`,
  }
}

export function accraToday(now = new Date()) {
  return accraParts(now).date
}

export function weekdayIndex(iso) {
  const [y, m, d] = String(iso).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function addDays(iso, n) {
  const [y, m, d] = String(iso).split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() + n)
  return dt.toISOString().slice(0, 10)
}

export function monthMatrix(ym) {
  const [y, m] = ym.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1, 1))
  const startPad = (first.getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const cells = []
  for (let i = 0; i < startPad; i++) cells.push(null)
  for (let d = 1; d <= days; d++) {
    cells.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`)
  }
  while (cells.length % 7) cells.push(null)
  return cells
}

export function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1))
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`
}

function minutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function fromMinutes(total) {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export function normalizeSettings(input) {
  const src = input && typeof input === 'object' ? input : {}
  let slot = Number(src.slotMinutes)
  if (![15, 30, 45, 60, 90, 120].includes(slot)) slot = DEFAULT_BOOKING.slotMinutes
  const dayStart = TIME_RE.test(src.dayStart || '') ? src.dayStart : DEFAULT_BOOKING.dayStart
  const dayEnd = TIME_RE.test(src.dayEnd || '') ? src.dayEnd : DEFAULT_BOOKING.dayEnd
  const days = Array.isArray(src.workingDays)
    ? [...new Set(src.workingDays.map(Number).filter((n) => n >= 0 && n <= 6))].sort((a, b) => a - b)
    : [...DEFAULT_BOOKING.workingDays]
  const blocked = Array.isArray(src.blockedDates)
    ? [...new Set(src.blockedDates.map(String).filter((d) => DATE_RE.test(d)))].sort().slice(0, 366)
    : []
  const slugs = Array.isArray(src.serviceSlugs)
    ? [...new Set(src.serviceSlugs.map((s) => String(s).trim()).filter(Boolean))].slice(0, 40)
    : []
  return {
    timezone: 'Africa/Accra',
    slotMinutes: slot,
    dayStart: minutes(dayStart) < minutes(dayEnd) ? dayStart : DEFAULT_BOOKING.dayStart,
    dayEnd: minutes(dayStart) < minutes(dayEnd) ? dayEnd : DEFAULT_BOOKING.dayEnd,
    workingDays: days.length ? days : [...DEFAULT_BOOKING.workingDays],
    serviceSlugs: slugs,
    blockedDates: blocked,
  }
}

export function slotsFor(settings) {
  const s = normalizeSettings(settings)
  const start = minutes(s.dayStart)
  const end = minutes(s.dayEnd)
  const out = []
  for (let t = start; t + s.slotMinutes <= end; t += s.slotMinutes) out.push(fromMinutes(t))
  return out
}

export function slotEnd(time, slotMinutes) {
  return fromMinutes(minutes(time) + Number(slotMinutes || 30))
}

export function dayClosed(iso, settings) {
  const s = normalizeSettings(settings)
  if (!DATE_RE.test(iso || '')) return true
  if (s.blockedDates.includes(iso)) return true
  return !s.workingDays.includes(weekdayIndex(iso))
}

export function consultationPath(link) {
  const label = String(link?.label || '')
  if (/book a consultation/i.test(label)) return '/book'
  return link?.to || '/book'
}

export function nextOpenDate(settings = DEFAULT_BOOKING, now = new Date()) {
  const s = normalizeSettings(settings)
  let iso = addDays(accraToday(now), 1)
  for (let i = 0; i < 21; i++) {
    if (!dayClosed(iso, s)) return iso
    iso = addDays(iso, 1)
  }
  return iso
}

export function validateBooking(input, settings, services, takenTimes, now = new Date()) {
  const s = normalizeSettings(settings)
  const slug = String(input?.service || input?.serviceSlug || '').trim()
  const service = (services || []).find((x) => x.slug === slug)
  if (!service) return { error: 'Choose a service.', status: 422 }
  if (s.serviceSlugs.length && !s.serviceSlugs.includes(slug)) {
    return { error: 'That service is not open for booking.', status: 422 }
  }
  const date = String(input?.date || '')
  if (!DATE_RE.test(date)) return { error: 'Choose a date.', status: 422 }
  const today = accraToday(now)
  if (date < today) return { error: 'That date has passed.', status: 422 }
  if (s.blockedDates.includes(date)) return { error: 'That date is blocked.', status: 422 }
  if (!s.workingDays.includes(weekdayIndex(date))) return { error: 'That day is closed.', status: 422 }
  const time = String(input?.time || '')
  if (!slotsFor(s).includes(time)) return { error: 'Choose an available time.', status: 422 }
  if (date === today && time <= accraParts(now).time) return { error: 'That time has passed.', status: 422 }
  if ((takenTimes || []).includes(time)) return { error: 'That time is already booked.', status: 409 }
  const name = String(input?.name || '').trim()
  const email = String(input?.email || '').trim()
  const phone = String(input?.phone || '').trim()
  const message = String(input?.message || '').trim()
  if (!name) return { error: 'Name is required.', status: 422 }
  if (name.length > 120) return { error: 'Name is too long.', status: 422 }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email.', status: 422 }
  if (email.length > 190) return { error: 'Email is too long.', status: 422 }
  if (!phone) return { error: 'Phone is required.', status: 422 }
  if (phone.length > 40) return { error: 'Phone is too long.', status: 422 }
  if (message.length > 300) return { error: 'Keep the message to 300 characters.', status: 422 }
  return {
    value: {
      serviceSlug: slug,
      serviceTitle: service.title,
      date,
      time,
      duration: s.slotMinutes,
      name,
      email,
      phone,
      message,
    },
  }
}
