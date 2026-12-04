import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { Ic, ease } from '../ui.jsx'
import { isDemoMode, DEMO_EMAIL, DEMO_PASSWORD } from '../../api/mode.js'

function Flight() {
  // path: starts bottom-left, curves up to top-right corner
  const d = 'M 20 400 C 100 380, 200 320, 320 240 S 500 120, 580 30'
  return (
    <svg className="lg-flight" viewBox="0 0 600 440" aria-hidden="true" preserveAspectRatio="xMaxYMin meet">
      <motion.path d={d} fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="2" strokeDasharray="3 11" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.6, ease: 'easeInOut', delay: 0.4 }} />
      {/* destination: top-right, pulsing ring */}
      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 2.8, type: 'spring', stiffness: 240, damping: 16 }} style={{ transformOrigin: '580px 30px' }}>
        <circle cx="580" cy="30" r="36" fill="rgba(243,100,9,.15)" />
        <circle cx="580" cy="30" r="20" fill="rgba(243,100,9,.28)" />
        <circle cx="580" cy="30" r="10" fill="#F36409" />
      </motion.g>
      {/* plane travels along the path */}
      <motion.g style={{ offsetPath: `path('${d}')`, offsetRotate: 'auto' }} initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: '100%' }} transition={{ duration: 2.6, ease: 'easeInOut', delay: 0.4 }}>
        <path d="M-13 -9 L14 0 L-13 9 L-6 0 Z" fill="#fff" />
      </motion.g>
    </svg>
  )
}

export default function Login() {
  const { login, session } = useAdmin()
  const nav = useNavigate(); const loc = useLocation()
  const demo = isDemoMode()
  const [email, setEmail] = useState(demo ? DEMO_EMAIL : '')
  const [pw, setPw] = useState(demo ? DEMO_PASSWORD : '')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if (session && !busy) return <Navigate to="/admin" replace />
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try {
      await login(email, pw)
      nav(loc.state?.from || '/admin', { replace: true })
    } catch (ex) {
      setErr(ex.message || 'Those details were not recognised.')
      setBusy(false)
    }
  }
  return (
    <div className="login">
      <div className="lg-bg" aria-hidden="true">
        <div className="lg-grid" />
        <span className="lg-blob a" />
        <span className="lg-blob b" />
        <span className="lg-blob c" />
        <Flight />
      </div>

      <motion.form className="lg-glass" onSubmit={submit}
        initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease, delay: 0.1 }}>

        {/* brand row inside the card */}
        <motion.div className="lg-brand-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <img src="./logo-white.png" alt="Marqetise" className="lg-card-logo" />
        </motion.div>

        <div className="lg-head">
          <p className="a-eyebrow light">Content studio</p>
          <h1>Welcome back</h1>
          <p className="a-sub">Sign in to manage the Marqetise website.</p>
        </div>

        <div className="lg-divider" />

        <label className="a-field">
          <span className="a-label">Email</span>
          <span className="a-inwrap"><Ic n="Mail" size={17} /><input className="a-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" placeholder="you@marqetise.com" /></span>
        </label>
        <label className="a-field">
          <span className="a-label">Password<a href="#" onClick={(e) => e.preventDefault()}>Forgot?</a></span>
          <span className="a-inwrap"><Ic n="KeyRound" size={17} /><input className="a-input" type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" placeholder="••••••••" />
            <button type="button" className="a-x" onClick={() => setShow(!show)} aria-label="Show password"><Ic n={show ? 'EyeOff' : 'Eye'} size={16} /></button></span>
        </label>

        <label className="lg-remember"><input type="checkbox" defaultChecked /> Keep me signed in on this device</label>

        <button className="a-btn a-btn-accent a-btn-lg lg-submit" disabled={busy}>
          {busy ? <span className="a-spin" /> : <Ic n="ArrowRight" size={18} />}
          <span>{busy ? 'Signing in…' : 'Sign in'}</span>
        </button>

        {err && <p className="lg-note lg-err" role="alert"><Ic n="CircleAlert" size={14} />{err}</p>}
        {demo ? (
          <p className="lg-note"><Ic n="Info" size={14} />Demo mode · <b>{DEMO_EMAIL}</b> / <b>{DEMO_PASSWORD}</b></p>
        ) : (
          <p className="lg-note"><Ic n="Info" size={14} />Sign in with the admin account created for this site.</p>
        )}
      </motion.form>

      <p className="lg-tag" aria-hidden="true">Beyond Marketing.</p>
    </div>
  )
}
