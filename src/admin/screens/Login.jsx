import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { Ic, ease } from '../ui.jsx'
import { isDemoMode, DEMO_EMAIL, DEMO_PASSWORD } from '../../api/mode.js'

/* ─── animated paper-plane flight to top-right ─── */
function Flight() {
  const d = 'M 20 420 C 120 390, 240 310, 380 220 S 560 90, 620 10'
  return (
    <svg className="lg-flight" viewBox="0 0 640 440" aria-hidden="true" preserveAspectRatio="xMaxYMin meet">
      <motion.path d={d} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1.5"
        strokeDasharray="4 14" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 3, ease: 'easeInOut', delay: 0.6 }} />
      {/* destination ring — top-right */}
      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 3.3, type: 'spring', stiffness: 220, damping: 18 }}
        style={{ transformOrigin: '620px 10px' }}>
        <circle cx="620" cy="10" r="44" fill="rgba(243,100,9,.10)" />
        <circle cx="620" cy="10" r="26" fill="rgba(243,100,9,.22)" />
        <circle cx="620" cy="10" r="11" fill="#F36409" />
      </motion.g>
      {/* plane */}
      <motion.g style={{ offsetPath: `path('${d}')`, offsetRotate: 'auto' }}
        initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: '100%' }}
        transition={{ duration: 3, ease: 'easeInOut', delay: 0.6 }}>
        <path d="M-13 -8 L15 0 L-13 8 L-5 0 Z" fill="rgba(255,255,255,.9)" />
      </motion.g>
    </svg>
  )
}

/* ─── pitch column bullets ─── */
const PITCH = [
  ['FileText',    'Edit every landing page section by section'],
  ['MonitorPlay', 'Live desktop & mobile preview as you type'],
  ['Inbox',       'Contact, waitlist & booking inbox in one place'],
]

/* ─── trust logo strip (placeholder initials) ─── */
const LOGOS = ['MQ', 'DG', 'AC', 'SK']

export default function Login() {
  const { login, session } = useAdmin()
  const nav = useNavigate(); const loc = useLocation()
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

      {/* ── aurora background ── */}
      <div className="lg-bg" aria-hidden="true">
        <div className="lg-grid" />
        <span className="lg-blob teal"  />
        <span className="lg-blob rose"  />
        <span className="lg-blob navy"  />
        <span className="lg-blob amber" />
        <Flight />
      </div>

      {/* ── sticky translucent nav ── */}
      <nav className="lg-nav" aria-label="Studio navigation">
        <img src="./logo-white.png" alt="Marqetise" className="lg-nav-logo" />
        <span className="lg-nav-badge">Content Studio</span>
      </nav>

      {/* ── split layout ── */}
      <div className="lg-split">

        {/* left pitch column */}
        <motion.div className="lg-pitch"
          initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.1 }}>
          <span className="lg-pitch-badge"><span className="lg-pitch-dot" />Studio v2 — live</span>
          <h2 className="lg-pitch-title">
            Manage<br />
            <span className="lg-pitch-accent">every page</span><br />
            of Marqetise.
          </h2>
          <p className="lg-pitch-sub">
            Edit, preview and publish your site — services, academy courses,
            contact details and booking settings — from one place.
          </p>
          <ul className="lg-bullets">
            {PITCH.map(([icon, text], i) => (
              <motion.li key={text}
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1, duration: 0.5, ease }}>
                <span className="lg-bullet-ic"><Ic n={icon} size={15} /></span>
                {text}
              </motion.li>
            ))}
          </ul>
          {/* trust strip */}
          <div className="lg-trust">
            <div className="lg-trust-logos">
              {LOGOS.map((l) => <span key={l} className="lg-trust-logo">{l}</span>)}
            </div>
            <p>Trusted by the team building beyond marketing.</p>
          </div>
        </motion.div>

        {/* right glass card */}
        <motion.form className="lg-glass" onSubmit={submit}
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease, delay: 0.2 }}>

          <div className="lg-head">
            <h1>Welcome back</h1>
            <p className="lg-sub">Sign in to manage the Marqetise website.</p>
          </div>

          {/* SSO row */}
          <div className="lg-sso">
            <button type="button" className="lg-sso-btn" disabled>
              <Ic n="Globe" size={16} /><span>Google</span>
            </button>
            <button type="button" className="lg-sso-btn" disabled>
              <Ic n="Command" size={16} /><span>GitHub</span>
            </button>
          </div>

          <div className="lg-or"><span>or with email</span></div>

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
              <button type="button" className="a-x" onClick={() => setShow(!show)}
                aria-label="Show password">
                <Ic n={show ? 'EyeOff' : 'Eye'} size={15} />
              </button>
            </span>
          </label>

          <label className="lg-remember">
            <input type="checkbox" defaultChecked />
            Remember me
          </label>

          {/* gradient CTA */}
          <button className="lg-cta" disabled={busy}>
            {busy ? <span className="a-spin" /> : <Ic n="ArrowRight" size={17} />}
            <span>{busy ? 'Signing in…' : 'Sign in to Studio'}</span>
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
              SSO is disabled on this install. Sign in with the admin account.
            </p>
          )}
        </motion.form>
      </div>

      <p className="lg-tag" aria-hidden="true">Beyond Marketing.</p>
    </div>
  )
}
