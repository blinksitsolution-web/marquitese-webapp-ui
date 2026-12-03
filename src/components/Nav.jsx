import { NavLink, Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Icon, ease } from './motion.jsx'
import { Btn } from './Buttons.jsx'

import { useContent } from '../content/store.js'
import { consultationPath } from '../booking/schedule.js'

export default function Nav() {
  const s = useContent().settings
  const links = (s.nav || []).filter((l) => l.visible !== false)
  const cta = s.navCta || { label: 'Book a consultation', to: '/book' }
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const darkTop = ['/', '/cybersecurity'].includes(pathname) || pathname.startsWith('/academy/')
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 0)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  const light = !scrolled && darkTop && !open
  const solid = scrolled && !open
  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${light ? 'is-light' : ''} ${solid ? 'is-solid' : ''}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-logo" aria-label="Marqetise home">
          <img src={light || open ? './logo-white.png' : './logo.png'} alt="Marqetise" />
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {links.map((l, i) => (
            <NavLink key={i} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}{l.badge && <span className="nav-badge">{l.badge}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="nav-cta"><Btn to={consultationPath(cta)} variant="primary">{cta.label}</Btn></div>
        <button className="nav-burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'X' : 'Menu'} size={22} />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="mnav" initial={{ clipPath: 'circle(0% at 92% 4%)' }} animate={{ clipPath: 'circle(150% at 92% 4%)' }}
            exit={{ clipPath: 'circle(0% at 92% 4%)' }} transition={{ duration: 0.6, ease }}>
            <nav aria-label="Mobile">
              {[{ to: '/', label: 'Home' }, ...links].map((l, i) => (
                <motion.div key={i} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05, ease, duration: 0.6 }}>
                  <NavLink to={l.to} end>{l.label}{l.badge && <span className="nav-badge">{l.badge}</span>}<Icon name="ArrowUpRight" size={26} /></NavLink>
                </motion.div>
              ))}
            </nav>
            <div className="mnav-foot"><Btn to={consultationPath(cta)}>{cta.label}</Btn></div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
