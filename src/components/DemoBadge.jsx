import { useEffect, useState } from 'react'
import { isDemoMode } from '../api/mode.js'
import { DEMO_DB_KEY } from '../api/browserDemo.js'
import { isPreview } from '../content/store.js'

export default function DemoBadge() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const show = isDemoMode() && !isPreview

  useEffect(() => {
    if (!show) return undefined
    document.body.classList.add('has-demo')
    return () => document.body.classList.remove('has-demo')
  }, [show])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    const onPointer = (e) => { if (!e.target.closest?.('.demo-badge')) setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  if (!show) return null

  const reset = () => {
    if (busy) return
    if (!confirm('Reset demo data to the original Marqetise copy? This clears edits in this browser.')) return
    setBusy(true)
    localStorage.removeItem(DEMO_DB_KEY)
    location.reload()
  }

  return (
    <div className={`demo-badge ${open ? 'is-open' : ''}`}>
      {open && (
        <div className="demo-badge-panel" id="demo-badge-panel">
          <p>Demo mode — data resets</p>
          <button type="button" onClick={reset} disabled={busy}>{busy ? 'Resetting…' : 'Reset'}</button>
        </div>
      )}
      <button
        type="button"
        className="demo-badge-toggle"
        aria-expanded={open}
        aria-controls="demo-badge-panel"
        aria-label={open ? 'Hide demo mode details' : 'Demo mode — data resets. Show details'}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="demo-badge-dot" aria-hidden="true" />
        <span>Demo</span>
      </button>
    </div>
  )
}
