import { DEFAULT_BOOKING, BOOKING_STATUSES, accraParts, accraToday, dayClosed, normalizeSettings, slotsFor, validateBooking } from '../booking/schedule.js'

// In-browser (or in-memory) stand-in for the PHP API. No network, no database.
// The whole demo database lives in one storage key so the public site and the admin
// share drafts, published content and the inbox in the same browser.

export const DEMO_DB_KEY = 'marqetise:db'
export const DEMO_EMAIL = 'james@marqetise.example'
export const DEMO_PASSWORD = 'demo-password'

const clone = (v) => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)))

export function memoryStorage() {
  const m = new Map()
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  }
}

export function createDemoStore(storage, seed) {
  const fail = (status, error) => {
    const err = new Error(error)
    Object.defineProperty(err, 'status', { value: status })
    throw err
  }

  function blank(session = null) {
    return {
      published: clone(seed.defaults),
      draft: clone(seed.defaults),
      submissions: clone(seed.submissions),
      bookings: clone(seed.bookings || []),
      bookingSettings: normalizeSettings(seed.bookingSettings || DEFAULT_BOOKING),
      users: seed.users.map((u) => ({ ...clone(u), password: u.you ? DEMO_PASSWORD : '' })),
      activity: clone(seed.activity),
      session,
      publishedAt: null,
      csrf: 'demo-csrf',
    }
  }

  function load() {
    let db = null
    try {
      const raw = storage.getItem(DEMO_DB_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.draft && parsed.published && Array.isArray(parsed.submissions) && Array.isArray(parsed.users)) db = parsed
      }
    } catch { /* start fresh */ }
    if (!db) {
      db = blank()
      save(db)
      return db
    }
    let dirty = false
    if (!Array.isArray(db.bookings)) {
      db.bookings = clone(seed.bookings || [])
      dirty = true
    }
    if (!db.bookingSettings) {
      db.bookingSettings = normalizeSettings(seed.bookingSettings || DEFAULT_BOOKING)
      dirty = true
    }
    if (dirty) save(db)
    return db
  }

  function save(db) {
    storage.setItem(DEMO_DB_KEY, JSON.stringify(db))
    return db
  }

  function publicUser(u, youId) {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      perms: permsFor(u.role),
      demo: !!u.demo,
      last: u.last || '',
      you: u.id === youId,
    }
  }

  function permsFor(role) {
    const found = (seed.roles || []).find((r) => r.name === role)
    return found ? [...found.perms] : []
  }

  function currentUser(db) {
    if (!db.session?.userId) return null
    const u = db.users.find((x) => x.id === db.session.userId)
    if (!u || u.status === 'Disabled') return null
    return u
  }

  function requireUser(db) {
    const u = currentUser(db)
    if (!u) fail(401, 'Sign in required.')
    if (u.status === 'Invited') fail(403, 'This account has not been activated.')
    return u
  }

  function requirePerm(db, perm) {
    const u = requireUser(db)
    const perms = permsFor(u.role)
    if (!perms.includes(perm)) fail(403, 'You do not have permission to do that.')
    if (u.role === 'Viewer') fail(403, 'This role is read-only.')
    return u
  }

  function shapeBooking(b) {
    return {
      id: b.id,
      serviceSlug: b.serviceSlug,
      serviceTitle: b.serviceTitle,
      date: b.date,
      time: b.time,
      duration: b.duration,
      name: b.name,
      email: b.email,
      phone: b.phone || '',
      message: b.message || '',
      status: b.status,
      createdAt: b.createdAt,
      demo: !!b.demo,
    }
  }

  function takenTimes(db, date, exceptId) {
    return db.bookings
      .filter((b) => b.date === date && b.status !== 'cancelled' && String(b.id) !== String(exceptId || ''))
      .map((b) => b.time)
  }

  function shapeSubmission(s) {
    return {
      id: s.id,
      type: s.type,
      date: s.date,
      status: s.status,
      name: s.name,
      email: s.email,
      phone: s.phone || '',
      company: s.company || '',
      interest: s.interest || '',
      message: s.message || '',
      demo: !!s.demo,
    }
  }

  function validateDoc(doc) {
    if (!doc || typeof doc !== 'object' || !doc.pages || !doc.settings) fail(422, 'Content is missing pages or settings.')
    return doc
  }

  return {
    readPublished() {
      return clone(load().published)
    },
    readDraft() {
      return clone(load().draft)
    },
    csrf() {
      return { token: load().csrf }
    },
    me() {
      const db = load()
      const u = currentUser(db)
      return u ? publicUser(u, u.id) : null
    },
    login(email, password) {
      const db = load()
      const emailNorm = String(email || '').trim().toLowerCase()
      const u = db.users.find((x) => String(x.email).toLowerCase() === emailNorm)
      if (!u || !u.password || u.password !== String(password) || u.status === 'Disabled') {
        fail(401, 'Those details were not recognised.')
      }
      if (u.status === 'Invited') fail(403, 'This account has not been activated.')
      u.last = new Date().toISOString()
      db.session = { userId: u.id }
      save(db)
      return publicUser(u, u.id)
    },
    logout() {
      const db = load()
      db.session = null
      save(db)
    },
    changePassword(current, next) {
      const db = load()
      const u = requireUser(db)
      if (String(next || '').length < 8) fail(422, 'Use at least 8 characters.')
      if (u.password !== String(current || '')) fail(422, 'Current password is not correct.')
      u.password = String(next)
      save(db)
    },
    bootstrap() {
      const db = load()
      const u = currentUser(db)
      return {
        session: u ? publicUser(u, u.id) : null,
        draft: clone(db.draft),
        published: clone(db.published),
        submissions: db.submissions.map(shapeSubmission),
        bookings: db.bookings.map(shapeBooking),
        bookingSettings: normalizeSettings(db.bookingSettings),
        users: db.users.map((x) => publicUser(x, u?.id)),
        activity: clone(db.activity),
        publishedAt: db.publishedAt,
      }
    },
    saveDraft(doc) {
      const db = load()
      requirePerm(db, 'content')
      db.draft = clone(validateDoc(doc))
      save(db)
      return { content: clone(db.draft) }
    },
    publish() {
      const db = load()
      const u = requirePerm(db, 'publish')
      db.published = clone(db.draft)
      db.publishedAt = new Date().toISOString()
      db.activity.unshift({ id: 'a' + Date.now(), at: db.publishedAt, who: u.name, action: 'Published', target: 'All pending changes went live' })
      save(db)
      return { content: clone(db.published), publishedAt: db.publishedAt }
    },
    discard() {
      const db = load()
      requirePerm(db, 'content')
      db.draft = clone(db.published)
      save(db)
      return { content: clone(db.draft) }
    },
    reset() {
      const db = load()
      const u = requirePerm(db, 'settings')
      if (u.role !== 'Owner' && u.role !== 'Admin') fail(403, 'Only an owner or admin can reset content.')
      const session = db.session
      const next = blank(session)
      next.activity.unshift({ id: 'a' + Date.now(), at: new Date().toISOString(), who: u.name, action: 'Reset', target: 'Content restored to the original Marqetise copy' })
      save(next)
      const boot = this.bootstrap()
      return { content: boot.draft, publishedAt: boot.publishedAt, submissions: boot.submissions, bookings: boot.bookings, bookingSettings: boot.bookingSettings, users: boot.users, activity: boot.activity }
    },
    listSubmissions() {
      const db = load()
      requireUser(db)
      if (!permsFor(currentUser(db).role).includes('submissions')) fail(403, 'You do not have permission to do that.')
      return { submissions: db.submissions.map(shapeSubmission) }
    },
    createSubmission(body) {
      const type = body?.type
      if (type !== 'contact' && type !== 'waitlist') fail(422, 'Type must be contact or waitlist.')
      const name = String(body.name || '').trim()
      const email = String(body.email || '').trim()
      if (!name) fail(422, 'name is required.')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(422, 'Enter a valid email.')
      const db = load()
      const sub = {
        id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        type,
        date: new Date().toISOString(),
        status: 'New',
        name: name.slice(0, 120),
        email: email.slice(0, 190),
        phone: String(body.phone || '').slice(0, 40),
        company: String(body.company || '').slice(0, 190),
        interest: String(body.interest || '').slice(0, 80),
        message: String(body.message || '').slice(0, 5000),
        demo: false,
      }
      db.submissions.unshift(sub)
      save(db)
      return { submission: shapeSubmission(sub) }
    },
    updateSubmission(id, patch) {
      const db = load()
      requirePerm(db, 'submissions')
      const s = db.submissions.find((x) => String(x.id) === String(id))
      if (!s) fail(404, 'Submission not found.')
      const status = patch?.status
      if (!['New', 'Read', 'Replied', 'Archived'].includes(status)) fail(422, 'Unknown status.')
      s.status = status
      save(db)
      return { submission: shapeSubmission(s) }
    },
    deleteSubmission(id) {
      const db = load()
      requirePerm(db, 'submissions')
      const before = db.submissions.length
      db.submissions = db.submissions.filter((x) => String(x.id) !== String(id))
      if (db.submissions.length === before) fail(404, 'Submission not found.')
      save(db)
    },
    listUsers() {
      const db = load()
      const u = requireUser(db)
      if (!permsFor(u.role).includes('users')) fail(403, 'You do not have permission to do that.')
      return { users: db.users.map((x) => publicUser(x, u.id)) }
    },
    createUser(body) {
      const db = load()
      const actor = requirePerm(db, 'users')
      const email = String(body.email || '').trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(422, 'Enter a valid email.')
      if (body.role === 'Owner') fail(422, 'The owner role can’t be assigned here.')
      if (!permsFor(body.role).length && body.role !== 'Viewer') {
        if (!['Admin', 'Editor', 'Viewer'].includes(body.role)) fail(422, 'Unknown role.')
      }
      const row = {
        id: 'u' + Math.random().toString(36).slice(2, 9),
        name: body.name || email.split('@')[0],
        email,
        role: body.role || 'Editor',
        status: 'Invited',
        last: '',
        demo: true,
        password: '',
      }
      db.users.push(row)
      save(db)
      return { user: publicUser(row, actor.id) }
    },
    updateUser(id, patch) {
      const db = load()
      const actor = requirePerm(db, 'users')
      const u = db.users.find((x) => x.id === id)
      if (!u) fail(404, 'User not found.')
      if (patch.role) {
        if (u.role === 'Owner' && patch.role !== 'Owner') fail(422, 'The owner role can’t be changed here.')
        if (patch.role === 'Owner') fail(422, 'The owner role can’t be assigned here.')
        u.role = patch.role
      }
      if (patch.status) u.status = patch.status
      if (patch.name) u.name = patch.name
      save(db)
      return { user: publicUser(u, actor.id) }
    },
    deleteUser(id) {
      const db = load()
      const actor = requirePerm(db, 'users')
      const u = db.users.find((x) => x.id === id)
      if (!u) fail(404, 'User not found.')
      if (u.id === actor.id) fail(422, 'You can’t remove your own account.')
      if (u.role === 'Owner') fail(422, 'The owner account can’t be removed.')
      db.users = db.users.filter((x) => x.id !== id)
      save(db)
    },
    listActivity() {
      const db = load()
      requireUser(db)
      return { activity: clone(db.activity).slice(0, 60) }
    },
    logActivity(entry) {
      const db = load()
      const u = requirePerm(db, 'content')
      const row = {
        id: 'a' + Date.now().toString(36),
        at: new Date().toISOString(),
        who: u.name,
        action: entry.action || 'Edited',
        target: String(entry.target || '').slice(0, 255),
      }
      if (!row.target) fail(422, 'target is required.')
      db.activity.unshift(row)
      db.activity = db.activity.slice(0, 60)
      save(db)
      return { activity: clone(db.activity) }
    },
    updateCourse(slug, patch) {
      const db = load()
      requirePerm(db, 'content')
      const course = db.draft.courses.find((c) => c.slug === slug)
      if (!course) fail(404, 'Course not found.')
      Object.assign(course, patch)
      if (patch.slug) course.slug = String(patch.slug)
      save(db)
      return { course: clone(course) }
    },
    getCourse(slug, scope = 'draft') {
      const db = load()
      const list = scope === 'published' ? db.published.courses : db.draft.courses
      const course = list.find((c) => c.slug === slug)
      if (!course) fail(404, 'Course not found.')
      return { course: clone(course) }
    },
    bookingSettings() {
      return { settings: normalizeSettings(load().bookingSettings) }
    },
    updateBookingSettings(input) {
      const db = load()
      requirePerm(db, 'settings')
      db.bookingSettings = normalizeSettings(input)
      save(db)
      return { settings: normalizeSettings(db.bookingSettings) }
    },
    availability(date) {
      const db = load()
      const settings = normalizeSettings(db.bookingSettings)
      const day = String(date || '')
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) fail(422, 'Choose a date.')
      const taken = new Set(takenTimes(db, day))
      const today = accraToday()
      const nowTime = accraParts().time
      const closed = day < today || dayClosed(day, settings)
      const slots = slotsFor(settings).map((time) => {
        let reason = ''
        if (day < today) reason = 'That date has passed.'
        else if (settings.blockedDates.includes(day)) reason = 'That date is blocked.'
        else if (dayClosed(day, settings)) reason = 'That day is closed.'
        else if (day === today && time <= nowTime) reason = 'That time has passed.'
        else if (taken.has(time)) reason = 'That time is already booked.'
        return { time, available: !reason, reason }
      })
      return { settings, date: day, closed, slots }
    },
    listBookings() {
      const db = load()
      requireUser(db)
      if (!permsFor(currentUser(db).role).includes('submissions')) fail(403, 'You do not have permission to do that.')
      return { bookings: db.bookings.map(shapeBooking) }
    },
    createBooking(body) {
      const db = load()
      const date = String(body?.date || '')
      const checked = validateBooking(body, db.bookingSettings, db.published.services || [], takenTimes(db, date))
      if (checked.error) fail(checked.status || 422, checked.error)
      const row = {
        id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        ...checked.value,
        status: 'pending',
        createdAt: new Date().toISOString(),
        demo: false,
      }
      db.bookings.unshift(row)
      save(db)
      return { booking: shapeBooking(row) }
    },
    updateBooking(id, patch) {
      const db = load()
      requirePerm(db, 'submissions')
      const row = db.bookings.find((b) => String(b.id) === String(id))
      if (!row) fail(404, 'Booking not found.')
      const status = patch?.status
      if (!BOOKING_STATUSES.includes(status)) fail(422, 'Unknown status.')
      if (status !== 'cancelled' && takenTimes(db, row.date, row.id).includes(row.time)) {
        fail(409, 'That time is already booked.')
      }
      row.status = status
      save(db)
      return { booking: shapeBooking(row) }
    },
    uploadMedia(file) {
      const db = load()
      requirePerm(db, 'media')
      const id = 'up-' + Math.random().toString(36).slice(2, 10)
      return {
        media: {
          id,
          src: file.dataUrl || file.src,
          name: file.name || id + '.webp',
          alt: '',
          w: file.w || 0,
          h: file.h || 0,
          kb: file.kb || 1,
          kind: 'Upload',
          generated: false,
        },
      }
    },
  }
}
