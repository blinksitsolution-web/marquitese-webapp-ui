import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useAdmin } from './state.jsx'
import { Ic } from './ui.jsx'

// Live preview: the real public site in an iframe (?preview=1 reads the draft).
// Draft changes are pushed in with postMessage on every keystroke.
export default function Preview({ route = '/', focus, device: dev, onDevice, compact }) {
  const { draft } = useAdmin()
  const [device, setDevice] = useState(dev || 'desktop')
  const frame = useRef(null); const box = useRef(null)
  const [size, setSize] = useState({ w: 800, h: 600 })
  const [loaded, setLoaded] = useState(false)
  const [nonce, setNonce] = useState(0)
  useEffect(() => { if (dev) setDevice(dev) }, [dev])
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(box.current); return () => ro.disconnect()
  }, [])
  const post = (msg) => frame.current?.contentWindow?.postMessage(msg, window.location.origin)
  useEffect(() => { if (!loaded) return; const t = setTimeout(() => post({ type: 'marq:content', content: draft }), 40); return () => clearTimeout(t) }, [draft, loaded])
  useEffect(() => { if (!loaded || !focus) return; const t = setTimeout(() => post({ type: 'marq:focus', section: focus.id ?? focus }), 250); return () => clearTimeout(t) }, [focus, loaded])
  useEffect(() => { setLoaded(false) }, [route, nonce])

  const W = device === 'mobile' ? 390 : 1440
  const H = device === 'mobile' ? 844 : null
  const scale = device === 'mobile' ? Math.min(1, (size.h - 40) / 844, (size.w - 40) / 410) : size.w / 1440
  const fh = device === 'mobile' ? H : size.h / scale
  const set = (d) => { setDevice(d); onDevice?.(d) }
  const src = `./index.html?preview=1#${route}`
  return (
    <div className={`pv ${compact ? 'compact' : ''}`}>
      <div className="pv-bar">
        <span className="pv-dots"><i /><i /><i /></span>
        <span className="pv-url"><Ic n="Lock" size={12} />marqetise.com<b>{route === '/' ? '' : route}</b></span>
        <div className="pv-dev" role="tablist" aria-label="Preview device">
          {[{ k: 'desktop', i: 'Monitor' }, { k: 'mobile', i: 'Smartphone' }].map((d) => (
            <button key={d.k} className={device === d.k ? 'on' : ''} onClick={() => set(d.k)} aria-label={d.k} title={d.k === 'desktop' ? 'Desktop · 1440' : 'Mobile · 390'}>
              {device === d.k && <motion.span layoutId="pvdev" className="pv-dev-bg" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              <Ic n={d.i} size={15} />
            </button>
          ))}
        </div>
        <button className="pv-ic" title="Reload preview" onClick={() => setNonce(nonce + 1)}><Ic n="RefreshCw" size={15} /></button>
        <a className="pv-ic" title="Open preview in a new tab" href={src} target="_blank" rel="noreferrer"><Ic n="ExternalLink" size={15} /></a>
      </div>
      <div className={`pv-stage ${device}`} ref={box}>
        <span className="pv-live"><i />Live preview · draft</span>
        <motion.div className="pv-frame" key={device} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}
          style={{ width: W * scale, height: (fh || 0) * scale }}>
          <iframe key={route + nonce} ref={frame} title="Live preview" src={src} onLoad={() => { setLoaded(true); post({ type: 'marq:content', content: draft }) }}
            style={{ width: W, height: fh, transform: `scale(${scale})` }} />
        </motion.div>
      </div>
    </div>
  )
}

// Slide-in live preview used by the content editors.
export function PreviewDrawer({ open, onClose, route, focus }) {
  return (
    <motion.aside className="pv-drawer" initial={false} animate={{ x: open ? 0 : '105%' }} transition={{ type: 'spring', stiffness: 320, damping: 36 }} aria-hidden={!open}>
      <div className="pv-drawer-h"><b><Ic n="MonitorPlay" size={16} />Live preview</b><button className="a-x" onClick={onClose} aria-label="Close preview"><Ic n="X" size={17} /></button></div>
      {open && <Preview route={route} focus={focus} compact />}
    </motion.aside>
  )
}
