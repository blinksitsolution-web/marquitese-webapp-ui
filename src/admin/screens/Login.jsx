import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { Ic, ease } from '../ui.jsx'
import { isDemoMode, DEMO_EMAIL, DEMO_PASSWORD } from '../../api/mode.js'

function Flight() {
  const d = 'M 30 320 C 100 290, 200 200, 320 160 S 480 60, 540 20'
  return (
    <svg className="lg-flight" viewBox="0 0 560 340" aria-hidden="true" preserveAspectRatio="xMaxYMin meet">
      <motion.path d={d} fill="none" stroke="rgba(255,255,255,.35)"
        strokeWidth="1.5" strokeDasharray="4 12" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 2.6, ease: 'easeInOut', delay: 0.5 }} />
      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 2.9, type: 'spring', stiffness: 240, damping: 16 }}
        style={{ transformOrigin: '540px 20px' }}>
        <circle cx="540" cy="20" r="38" fill="rgba(243,100,9,.14)" />
        <circle cx="540" cy="20" r="22" fill="rgba(243,100,9,.26)" />
        <circle cx="540" cy="20" r="10" fill="#F36409" />
      </motion.g>
      <motion.g style={{ offsetPath: `path('${d}')`, offsetRotate: 'auto' }}
        initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: '100%' }}
        transition={{ duration: 2.6, ease: 'easeInOut', delay: 0.5 }}>
        <path d="M-12 -8 L14 0 L-12 8 L-5 0 Z" fill="#fff" />
      </motion.g>
    </svg>
  )
}

export default function Login() {
  const { login, session } = useAdmin()
  const nav = useNavigate()
  const loc = useLocation()
  const demo = isDemoMode()
  const [email, setEmail] = useState(demo ? DEMO_EMAIL : '')
  const [pw,    setPw]    = useState(demo ? DEMO_PASSWORD : '')
  const [show,  setShow]  = useState(false)
  const [busy,  setBusy]  = useState(false)
  const [err,   setErr]   = useState('')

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
      {/* ── left: hero image panel ── */}
      <div className="lg-panel" aria-hidden="true">
        <img src="./img/hero.webp" alt="" className="lg-panel-img" />
        {/* blue brand gradient overlay */}
        <div className="lg-panel-shade" />
        {/* subtle dot-grid over the shade */}
        <div className="lg-panel-grid" />
        {/* paper-plane flight to top-right */}
        <Flight />
        {/* logo + tagline bottom-left of panel */}
        <div className="lg-panel-brand">
          <motion.img src="./logo-white.png" alt="Marqetise"
            className="lg-panel-logo"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }} />
          <motion.p className="lg-panel-tag"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}>
            Beyond Marketing.
          </motion.p>
        </div>
      </div>

      {/* ── right: glass form ── */}
      <div className="lg-right">
        <motion.form className="lg-glass" onSubmit={submit}
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease, delay: 0.15 }}>

          {/* header */}
          <div className="lg-head">
            <p className="lg-eyebrow">Content Studio</p>
            <h1>Welcome back</h1>
            <p className="lg-sub">Sign in to manage the Marqetise website.</p>
          </div>

          {/* email */}
          <label className="a-field">
            <span className="a-label">Email</span>
            <span className="a-inwrap">
              <Ic n="Mail" size={16} />
              <input className="a-input" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                required autoComplete="username"
                placeholder="you@marqetise.com" />
            </span>
          </label>

          {/* password */}
          <label className="a-field">
            <span className="a-label">
              Password
              <a href="#" onClick={(e) => e.preventDefault()}>Forgot?</a>
            </span>
            <span className="a-inwrap">
              <Ic n="KeyRound" size={16} />
              <input className="a-input"
                type={show ? 'text' : 'password'} value={pw}
                onChange={(e) => setPw(e.target.value)}
                required autoComplete="current-password"
                placeholder="••••••••" />
              <button type="button" className="a-x"
                onClick={() => setShow(!show)} aria-label="Show password">
                <Ic n={show ? 'EyeOff' : 'Eye'} size={15} />
              </button>
            </span>
          </label>

          <label className="lg-remember">
            <input type="checkbox" defaultChecked />
            Keep me signed in
          </label>

          {/* CTA */}
          <button className="lg-cta" disabled={busy}>
            {busy ? <span className="a-spin" /> : <Ic n="ArrowRight" size={17} />}
            <span>{busy ? 'Signing in…' : 'Sign in'}</span>
          </button>

          {err && (
            <p className="lg-note lg-err" role="alert">
              <Ic n="CircleAlert" size={13} />{err}
            </p>
          )}

          {demo ? (
            <p className="lg-note">
              <Ic n="Info" size={13} />
              Demo · <b>{DEMO_EMAIL}</b> / <b>{DEMO_PASSWORD}</b>
            </p>
          ) : (
            <p className="lg-note">
              <Ic n="Info" size={13} />
              Sign in with the admin account created for this site.
            </p>
          )}
        </motion.form>
      </div>
    </div>
  )
}
