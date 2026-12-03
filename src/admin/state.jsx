import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULTS } from '../content/store.js'
import { api } from '../api/client.js'
import { demo, DEMO_DB_KEY } from '../api/browserDemo.js'
import { isDemoMode } from '../api/mode.js'

const Ctx = createContext(null)
export const useAdmin = () => useContext(Ctx)

const THEME_KEY = 'marqetise:theme'

export function getIn(o, path) { return path.reduce((a, k) => (a == null ? a : a[k]), o) }
export function setIn(o, path, v) {
  if (!path.length) return v
  const [k, ...rest] = path
  const base = o ?? (typeof k === 'number' ? [] : {})
  const copy = Array.isArray(base) ? [...base] : { ...base }
  copy[k] = setIn(base[k], rest, v)
  return copy
}
export function countDiff(a, b) {
  if (a === b) return 0
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return 1
  if (Array.isArray(a) !== Array.isArray(b)) return 1
  if (Array.isArray(a) && a.length !== b.length) return 1
  let n = 0
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) n += countDiff(a[k], b[k])
  return n
}
export const uid = () => Math.random().toString(36).slice(2, 9)

const demoBoot = isDemoMode() ? demo.bootstrap() : null

export function AdminProvider({ children }) {
  const [published, setPublished] = useState(() => demoBoot?.published || DEFAULTS)
  const [draft, setDraft] = useState(() => demoBoot?.draft || DEFAULTS)
  const [activity, setActivity] = useState(() => demoBoot?.activity || [])
  const [subs, setSubsState] = useState(() => demoBoot?.submissions || [])
  const [bookings, setBookingsState] = useState(() => demoBoot?.bookings || [])
  const [bookingSettings, setBookingSettingsState] = useState(() => demoBoot?.bookingSettings || null)
  const [users, setUsersState] = useState(() => demoBoot?.users || [])
  const [session, setSession] = useState(() => demoBoot?.session || null)
  const [theme, setTheme] = useState(() => (typeof localStorage !== 'undefined' && localStorage.getItem(THEME_KEY)) || 'light')
  const [toasts, setToasts] = useState([])
  const [publishedAt, setPublishedAt] = useState(() => demoBoot?.publishedAt || null)
  const [booting, setBooting] = useState(!demoBoot)
  const lastLog = useRef({})
  const draftRef = useRef(draft)
  draftRef.current = draft
  const hydrated = useRef(!!demoBoot)
  const lastSaved = useRef(demoBoot ? JSON.stringify(demoBoot.draft) : '')
  const mute = useRef(false)

  const toast = useCallback((msg, kind = 'ok') => {
    const id = uid(); setToasts((t) => [...t, { id, msg, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const applyBundle = useCallback((bundle, { keepSession = false } = {}) => {
    mute.current = true
    if (bundle.content) {
      lastSaved.current = JSON.stringify(bundle.content)
      setDraft(bundle.content)
      setPublished(bundle.content)
    } else if (bundle.draft) {
      lastSaved.current = JSON.stringify(bundle.draft)
      setDraft(bundle.draft)
      setPublished(bundle.published || bundle.draft)
    }
    if (bundle.submissions) setSubsState(bundle.submissions)
    if (Array.isArray(bundle.bookings)) setBookingsState(bundle.bookings)
    if (bundle.bookingSettings) setBookingSettingsState(bundle.bookingSettings)
    if (bundle.users) setUsersState(bundle.users)
    if (bundle.activity) setActivity(bundle.activity)
    if ('publishedAt' in bundle) setPublishedAt(bundle.publishedAt)
    if (!keepSession && bundle.session) setSession(bundle.session)
    mute.current = false
  }, [])

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem(THEME_KEY, theme) }, [theme])

  useEffect(() => {
    if (isDemoMode()) return undefined
    let cancel = false
    ;(async () => {
      try {
        const bundle = await api.bootstrap()
        if (cancel) return
        if (bundle.session) applyBundle(bundle)
      } catch (e) {
        if (!cancel) toast(e.message || 'Could not reach the API', 'err')
      } finally {
        if (!cancel) {
          hydrated.current = true
          setBooting(false)
        }
      }
    })()
    return () => { cancel = true }
  }, [applyBundle, toast])

  useEffect(() => {
    if (!hydrated.current) return undefined
    const t = setTimeout(() => {
      const doc = draftRef.current
      const serial = JSON.stringify(doc)
      if (serial === lastSaved.current) return
      if (!session) return
      lastSaved.current = serial
      api.saveDraft(doc).catch((e) => toast(e.message || 'Could not save the draft', 'err'))
    }, 400)
    return () => clearTimeout(t)
  }, [draft, session, toast])

  useEffect(() => {
    if (!isDemoMode()) return undefined
    const on = (e) => {
      if (e.key !== DEMO_DB_KEY) return
        if (!e.newValue) { location.reload(); return }
      try {
        const db = JSON.parse(e.newValue)
        mute.current = true
        if (Array.isArray(db.submissions)) setSubsState(db.submissions)
        if (Array.isArray(db.bookings)) setBookingsState(db.bookings)
        if (db.bookingSettings) setBookingSettingsState(db.bookingSettings)
        mute.current = false
      } catch { /* ignore */ }
    }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])

  const syncSubs = useCallback((prev, next) => {
    const prevMap = new Map(prev.map((s) => [String(s.id), s]))
    const nextMap = new Map(next.map((s) => [String(s.id), s]))
    for (const [id, row] of nextMap) {
      const old = prevMap.get(id)
      if (old && old.status !== row.status) {
        api.updateSubmission(id, { status: row.status }).catch((e) => toast(e.message || 'Could not update the submission', 'err'))
      }
    }
    for (const id of prevMap.keys()) {
      if (!nextMap.has(id)) api.deleteSubmission(id).catch((e) => toast(e.message || 'Could not delete the submission', 'err'))
    }
  }, [toast])

  const syncUsers = useCallback((prev, next) => {
    const nextIds = new Set(next.map((u) => u.id))
    for (const u of prev) {
      if (!nextIds.has(u.id)) api.deleteUser(u.id).catch((e) => toast(e.message || 'Could not remove that user', 'err'))
    }
    for (const u of next) {
      const old = prev.find((x) => x.id === u.id)
      if (!old) {
        api.createUser({ email: u.email, role: u.role, name: u.name }).then((res) => {
          mute.current = true
          setUsersState((curr) => curr.map((x) => (x.id === u.id ? { ...res.user, demo: true } : x)))
          mute.current = false
        }).catch((e) => toast(e.message || 'Could not add that user', 'err'))
      } else {
        const patch = {}
        if (old.role !== u.role) patch.role = u.role
        if (old.status !== u.status) patch.status = u.status
        if (old.name !== u.name) patch.name = u.name
        if (Object.keys(patch).length) api.updateUser(u.id, patch).catch((e) => toast(e.message || 'Could not update that user', 'err'))
      }
    }
  }, [toast])

  const setSubs = useCallback((next) => {
    setSubsState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next
      if (!mute.current) queueMicrotask(() => syncSubs(prev, resolved))
      return resolved
    })
  }, [syncSubs])

  const setUsers = useCallback((next) => {
    setUsersState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next
      if (!mute.current) queueMicrotask(() => syncUsers(prev, resolved))
      return resolved
    })
  }, [syncUsers])

  const log = useCallback((target, action = 'Edited') => {
    const now = Date.now()
    let created = false
    setActivity((a) => {
      if (lastLog.current.target === target && now - lastLog.current.at < 20000 && a[0]?.target === target) {
        lastLog.current.at = now
        return [{ ...a[0], at: new Date(now).toISOString() }, ...a.slice(1)]
      }
      created = true
      lastLog.current = { target, at: now }
      return [{ id: uid(), at: new Date(now).toISOString(), who: session?.name || 'Admin', action, target }, ...a]
    })
    if (created) api.logActivity({ action, target }).catch(() => {})
  }, [session])

  const update = useCallback((path, value, label) => {
    setDraft((d) => setIn(d, path, value))
    if (label) log(label)
  }, [log])

  const publish = useCallback(async () => {
    if (session?.perms && !session.perms.includes('publish')) {
      toast('Your role can’t publish.', 'err')
      return
    }
    const doc = draftRef.current
    try {
      lastSaved.current = JSON.stringify(doc)
      await api.saveDraft(doc)
      const res = await api.publish()
      setPublished(doc)
      setPublishedAt(res.publishedAt)
      setActivity((a) => [{ id: uid(), at: res.publishedAt || new Date().toISOString(), who: session?.name || 'Admin', action: 'Published', target: 'All pending changes went live' }, ...a])
      toast('Published — the live site is updated.')
    } catch (e) {
      lastSaved.current = ''
      toast(e.message || 'Publish failed', 'err')
    }
  }, [session, toast])

  const discard = useCallback(async () => {
    try {
      await api.discardDraft()
      setDraft(published)
      lastSaved.current = JSON.stringify(published)
      toast('Unpublished changes discarded.')
    } catch (e) {
      toast(e.message || 'Could not discard the draft', 'err')
    }
  }, [published, toast])

  const resetAll = useCallback(async () => {
    try {
      const res = await api.resetContent()
      applyBundle({ ...res, content: res.content }, { keepSession: true })
      toast('Content reset to the original Marqetise copy.')
    } catch (e) {
      toast(e.message || 'Could not reset content', 'err')
    }
  }, [applyBundle, toast])

  const login = async (email, password) => {
    const user = await api.login(email, password)
    const bundle = await api.bootstrap()
    applyBundle(bundle.session ? bundle : { ...bundle, session: user })
    hydrated.current = true
    return bundle.session || user
  }
  const logout = async () => {
    try { await api.logout() } catch { /* leave the screen anyway */ }
    setSession(null)
  }
  const changePassword = async (current, next) => {
    await api.changePassword(current, next)
    toast('Password updated.')
  }
  const setBookingStatus = async (id, status) => {
    const res = await api.updateBooking(id, { status })
    setBookingsState((list) => list.map((b) => (String(b.id) === String(id) ? res.booking : b)))
    return res.booking
  }
  const saveBookingSettings = async (next) => {
    const res = await api.updateBookingSettings(next)
    setBookingSettingsState(res.settings)
    toast('Booking calendar updated.')
    return res.settings
  }

  const pending = useMemo(() => countDiff(draft, published), [draft, published])
  const value = {
    draft, published, update, publish, discard, resetAll, pending, activity, log,
    subs, setSubs, bookings, setBookingStatus, bookingSettings, saveBookingSettings, users, setUsers, session, login, logout, changePassword,
    theme, setTheme, toast, toasts, publishedAt, booting,
  }
  if (booting) {
    return <div className="a-boot"><span className="a-spin" /> Loading the studio…</div>
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// Binds a value in the draft to an input.
export function useField(path, label) {
  const { draft, update } = useAdmin()
  return [getIn(draft, path), (v) => update(path, v, label)]
}
