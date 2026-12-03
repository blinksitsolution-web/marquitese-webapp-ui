import { useState } from 'react'
import { isDemoMode } from '../api/mode.js'
import { DEMO_DB_KEY } from '../api/browserDemo.js'
import { isPreview } from '../content/store.js'

export default function DemoBadge() {
  const [busy, setBusy] = useState(false)
  if (!isDemoMode() || isPreview) return null
  const reset = () => {
    if (busy) return
    if (!confirm('Reset demo data to the original Marqetise copy? This clears edits in this browser.')) return
    setBusy(true)
    localStorage.removeItem(DEMO_DB_KEY)
    location.reload()
  }
  return (
    <div className="demo-badge">
      <span>Demo mode — data resets</span>
      <button type="button" onClick={reset} disabled={busy}>{busy ? 'Resetting…' : 'Reset'}</button>
    </div>
  )
}
