import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { Ic, ease } from '../ui.jsx'
import { isDemoMode, DEMO_EMAIL, DEMO_PASSWORD } from '../../api/mode.js'

function Flight() {
  const d = 'M 40 360 C 160 340, 180 200, 300 210 S 430 330, 520 150'
  return (
    <svg className="lg-flight" viewBox="0 0 600 420" aria-hidden="true">
      <motion.path d={d} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2.5" strokeDasharray="2 10" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, ease: 'easeInOut', delay: 0.3 }} />
      <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 2.4, type: 'spring', stiffness: 260, damping: 14 }} style={{ transformOrigin: '520px 150px' }}>
        <circle cx="520" cy="150" r="30" fill="rgba(243,100,9,.18)" />
        <circle cx="520" cy="150" r="16" fill="#F36409" />
      </motion.g>
      <motion.g style={{ offsetPath: `path('${d}')`, offsetRotate: 'auto' }} initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: '100%' }} transition={{ duration: 2.4, ease: 'easeInOut', delay: 0.3 }}>
        <path d="M-14 -11 L16 0 L-14 11 L-7 0 Z" fill="#fff" />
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
        <Flight />
      </div>
      <motion.img src="./logo-white.png" alt="Marqetise" className="lg-logo" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} />
      <motion.form className="lg-glass" onSubmit={submit} initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease, delay: 0.15 }}>
        <img src="./mark.png" alt="" className="lg-mark" />
        <div className="lg-head">
          <p className="a-eyebrow light">Content studio</p>
          <h1>Welcome back</h1>
          <p className="a-sub">Sign in to manage the Marqetise website.</p>
        </div>
        <label className="a-field"><span className="a-label">Email</span>
          <span className="a-inwrap"><Ic n="Mail" size={17} /><input className="a-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></span></label>
        <label className="a-field"><span className="a-label">Password<a href="#" onClick={(e) => e.preventDefault()}>Forgot?</a></span>
          <span className="a-inwrap"><Ic n="KeyRound" size={17} /><input className="a-input" type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" />
            <button type="button" className="a-x" onClick={() => setShow(!show)} aria-label="Show password"><Ic n={show ? 'EyeOff' : 'Eye'} size={16} /></button></span></label>
        <label className="lg-remember"><input type="checkbox" defaultChecked /> Keep me signed in on this device</label>
        <button className="a-btn a-btn-accent a-btn-lg lg-submit" disabled={busy}>
          {busy ? <span className="a-spin" /> : <Ic n="ArrowRight" size={18} />}<span>{busy ? 'Signing in…' : 'Sign in'}</span>
        </button>
        {err && <p className="lg-note lg-err" role="alert"><Ic n="CircleAlert" size={14} />{err}</p>}
        {demo ? (
          <p className="lg-note"><Ic n="Info" size={14} />Demo mode — data resets. Sign in with <b>{DEMO_EMAIL}</b> / <b>{DEMO_PASSWORD}</b></p>
        ) : (
          <p className="lg-note"><Ic n="Info" size={14} />Sign in with the admin account created for this site.</p>
        )}
      </motion.form>
      <p className="lg-tag" aria-hidden="true">Beyond Marketing.</p>
    </div>
  )
}
