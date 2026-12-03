import { isDemoMode } from './mode.js'
import { demo } from './browserDemo.js'

const base = String(import.meta.env.VITE_API_BASE || './api').replace(/\/$/, '')
let csrf = ''

function wrap(status, data) {
  if (data && data.ok === false) {
    const err = new Error(data.error || 'Request failed')
    Object.defineProperty(err, 'status', { value: status })
    throw err
  }
  return data
}

async function ensureCsrf() {
  if (isDemoMode() || csrf) return
  const res = await fetch(base + '/auth/csrf', { credentials: 'include', headers: { Accept: 'application/json' } })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.token) {
    const err = new Error(data.error || 'Could not start a session with the API.')
    Object.defineProperty(err, 'status', { value: res.status })
    throw err
  }
  csrf = data.token
}

async function http(method, path, opts = {}) {
  const { body, form } = opts
  const headers = { Accept: 'application/json' }
  if (csrf && method !== 'GET') headers['X-CSRF-Token'] = csrf
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const res = await fetch(base + path, { method, headers, body: payload, credentials: 'include' })
  const text = await res.text()
  let data = {}
  if (text) {
    try { data = JSON.parse(text) } catch { data = { ok: false, error: text.slice(0, 180) } }
  }
  return wrap(res.status, res.ok ? data : { ok: false, ...data, error: data.error || res.statusText })
}

export const api = {
  async login(email, password) {
    if (isDemoMode()) return demo.login(email, password)
    await ensureCsrf()
    const data = await http('POST', '/auth/login', { body: { email, password } })
    return data.user
  },
  async logout() {
    if (isDemoMode()) return demo.logout()
    await ensureCsrf()
    await http('POST', '/auth/logout')
    csrf = ''
  },
  async me() {
    if (isDemoMode()) return demo.me()
    await ensureCsrf()
    const data = await http('GET', '/auth/me')
    return data.user
  },
  async changePassword(current, next) {
    if (isDemoMode()) return demo.changePassword(current, next)
    await ensureCsrf()
    await http('POST', '/auth/password', { body: { current, next } })
  },
  async bootstrap() {
    if (isDemoMode()) return demo.bootstrap()
    await ensureCsrf()
    const me = await http('GET', '/auth/me')
    if (!me.user) {
      return { session: null, draft: null, published: null, submissions: [], users: [], activity: [], publishedAt: null }
    }
    const draft = await http('GET', '/content/draft')
    const [submissions, users, activity, bookings, bookingSettings] = await Promise.all([
      http('GET', '/submissions').catch((e) => (e.status === 403 ? { submissions: [] } : Promise.reject(e))),
      http('GET', '/users').catch((e) => (e.status === 403 ? { users: [] } : Promise.reject(e))),
      http('GET', '/activity').catch(() => ({ activity: [] })),
      http('GET', '/bookings').catch((e) => (e.status === 403 ? { bookings: [] } : Promise.reject(e))),
      http('GET', '/booking/settings').catch(() => ({ settings: null })),
    ])
    return {
      session: me.user,
      draft: draft.content,
      published: draft.published,
      submissions: submissions.submissions || [],
      bookings: bookings.bookings || [],
      bookingSettings: bookingSettings.settings,
      users: users.users || [],
      activity: activity.activity || [],
      publishedAt: draft.publishedAt,
    }
  },
  async getPublished() {
    if (isDemoMode()) return demo.readPublished()
    const data = await http('GET', '/content')
    return data.content
  },
  async saveDraft(doc) {
    if (isDemoMode()) return demo.saveDraft(doc)
    await ensureCsrf()
    return http('PUT', '/content/draft', { body: { content: doc } })
  },
  async publish() {
    if (isDemoMode()) return demo.publish()
    await ensureCsrf()
    return http('POST', '/content/publish')
  },
  async discardDraft() {
    if (isDemoMode()) return demo.discard()
    await ensureCsrf()
    return http('POST', '/content/discard')
  },
  async resetContent() {
    if (isDemoMode()) return demo.reset()
    await ensureCsrf()
    const data = await http('POST', '/content/reset')
    return { content: data.content, publishedAt: data.publishedAt, submissions: null, users: null, activity: null }
  },
  async createSubmission(body) {
    if (isDemoMode()) return demo.createSubmission(body)
    await ensureCsrf()
    return http('POST', '/submissions', { body })
  },
  async updateSubmission(id, patch) {
    if (isDemoMode()) return demo.updateSubmission(id, patch)
    await ensureCsrf()
    return http('PATCH', '/submissions/' + id, { body: patch })
  },
  async deleteSubmission(id) {
    if (isDemoMode()) return demo.deleteSubmission(id)
    await ensureCsrf()
    return http('DELETE', '/submissions/' + id)
  },
  async createUser(body) {
    if (isDemoMode()) return demo.createUser(body)
    await ensureCsrf()
    return http('POST', '/users', { body })
  },
  async updateUser(id, patch) {
    if (isDemoMode()) return demo.updateUser(id, patch)
    await ensureCsrf()
    return http('PUT', '/users/' + id, { body: patch })
  },
  async deleteUser(id) {
    if (isDemoMode()) return demo.deleteUser(id)
    await ensureCsrf()
    return http('DELETE', '/users/' + id)
  },
  async logActivity(entry) {
    if (isDemoMode()) return demo.logActivity(entry)
    await ensureCsrf()
    return http('POST', '/activity', { body: entry })
  },
  async getBookingSettings() {
    if (isDemoMode()) return demo.bookingSettings()
    return http('GET', '/booking/settings')
  },
  async getAvailability(date) {
    if (isDemoMode()) return demo.availability(date)
    return http('GET', '/booking/availability?date=' + encodeURIComponent(date))
  },
  async createBooking(body) {
    if (isDemoMode()) return demo.createBooking(body)
    await ensureCsrf()
    return http('POST', '/bookings', { body })
  },
  async updateBooking(id, patch) {
    if (isDemoMode()) return demo.updateBooking(id, patch)
    await ensureCsrf()
    return http('PATCH', '/bookings/' + encodeURIComponent(id), { body: patch })
  },
  async updateBookingSettings(settings) {
    if (isDemoMode()) return demo.updateBookingSettings(settings)
    await ensureCsrf()
    return http('PUT', '/booking/settings', { body: settings })
  },
  async uploadMedia(blob, name) {
    if (isDemoMode()) {
      const dataUrl = await blobToDataUrl(blob)
      return demo.uploadMedia({ name, dataUrl, kb: Math.round(blob.size / 1024) }).media
    }
    await ensureCsrf()
    const form = new FormData()
    form.append('file', blob, name)
    const data = await http('POST', '/media/upload', { form })
    return data.media
  },
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
