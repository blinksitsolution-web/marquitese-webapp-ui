// Shared content store. The public site reads the published document.
// Demo mode reads the in-browser database (same data the admin edits).
// Production mode loads it from the PHP API.
import { useSyncExternalStore } from 'react'
import defaults from './content.json'
import { isDemoMode } from '../api/mode.js'
import { demo, DEMO_DB_KEY } from '../api/browserDemo.js'
import { api } from '../api/client.js'

export const KEYS = { published: 'marqetise:content', draft: 'marqetise:draft', submissions: 'marqetise:submissions' }
export const DEFAULTS = defaults
export const isPreview = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('preview')

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
export function merge(base, over) {
  if (!isObj(base) || !isObj(over)) return over === undefined ? base : over
  const out = { ...base }
  for (const k of Object.keys(over)) out[k] = merge(base[k], over[k])
  return out
}

function demoDocument() {
  try { return isPreview ? demo.readDraft() : demo.readPublished() } catch { return null }
}

const load = () => (isDemoMode() ? demoDocument() : null) || defaults

let current = load()
const subs = new Set()
const emit = () => subs.forEach((f) => f())
export function setContent(next) {
  if (JSON.stringify(next) === JSON.stringify(current)) return
  current = next
  emit()
}

export async function hydratePublished() {
  const doc = await api.getPublished()
  if (doc) setContent(doc)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!isDemoMode() || e.key !== DEMO_DB_KEY) return
    const next = demoDocument()
    if (next) setContent(next)
  })
  // The admin preview pane pushes drafts straight in for instant, keystroke-level updates.
  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin || !isPreview) return
    if (e.data?.type === 'marq:content') setContent(merge(defaults, e.data.content))
  })
}

export function useContent() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => current, () => current)
}

// Resolve image paths: bundled assets are '/img/x.webp' (relative to the site root); uploads are data: URLs or /api/uploads/.
export const img = (s) => (!s ? '' : /^(data:|https?:|blob:)/.test(s) ? s : '.' + s)
export const isPh = (s) => !s || /to be provided/i.test(s)

export function addSubmission(sub) {
  return api.createSubmission(sub)
}
