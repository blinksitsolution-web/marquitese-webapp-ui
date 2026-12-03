import { useEffect, useMemo, useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin } from './state.jsx'
import { isDemoMode } from '../api/mode.js'
import { Ic, Btn, Modal, initials, ease } from './ui.jsx'
import { getPages } from './schema.js'

export const NAV = [
  { group: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: 'LayoutDashboard', end: true }] },
  { group: 'Content', items: [
    { to: '/admin/pages', label: 'Pages', icon: 'FileText' },
    { to: '/admin/services', label: 'Services', icon: 'Megaphone' },
    { to: '/admin/academy', label: 'Academy & courses', icon: 'GraduationCap' },
    { to: '/admin/team', label: 'Team & testimonials', icon: 'Users' },
    { to: '/admin/case-studies', label: 'Case studies', icon: 'BriefcaseBusiness' },
    { to: '/admin/media', label: 'Media library', icon: 'Images' },
  ] },
  { group: 'Engage', items: [
    { to: '/admin/submissions', label: 'Submissions', icon: 'Inbox', badge: 'subs' },
    { to: '/admin/bookings', label: 'Bookings', icon: 'CalendarDays', badge: 'bookings' },
  ] },
  { group: 'Settings', items: [
    { to: '/admin/settings', label: 'Site settings', icon: 'Settings' },
    { to: '/admin/users', label: 'Users & roles', icon: 'ShieldCheck' },
  ] },
]

function Sidebar({ onNav }) {
  const { theme, subs, bookings, session, logout, draft } = useAdmin()
  const newCount = subs.filter((s) => s.status === 'New').length
  const pendingBookings = (bookings || []).filter((b) => b.status === 'pending').length
  const kb = Math.round(JSON.stringify(draft).length / 1024)
  return (
    <aside className="a-side">
      <Link to="/admin" className="a-logo" onClick={onNav}>
        <img src={theme === 'dark' ? './logo-white.png' : './logo.png'} alt="Marqetise" />
        <span className="a-logo-tag">Admin</span>
      </Link>
      <nav className="a-nav">
        {NAV.map((g) => (
          <div key={g.group} className="a-nav-g">
            <p>{g.group}</p>
            {g.items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.end} onClick={onNav} className={({ isActive }) => (isActive ? 'on' : '')}>
                {({ isActive }) => (<>
                  {isActive && <motion.span layoutId="navpill" className="a-nav-pill" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                  <Ic n={it.icon} size={18} /><span>{it.label}</span>
                  {it.badge === 'subs' && newCount > 0 && <em>{newCount}</em>}
                  {it.badge === 'bookings' && pendingBookings > 0 && <em>{pendingBookings}</em>}
                </>)}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="a-side-foot">
        <div className="a-storage">
          {isDemoMode() ? (
            <>
              <div><Ic n="HardDrive" size={15} /><b>Demo mode</b></div>
              <p>Edits stay in this browser until you reset. {kb} KB stored.</p>
              <span className="a-meter"><i style={{ width: Math.min(100, (kb / 5000) * 100) + '%' }} /></span>
            </>
          ) : (
            <>
              <div><Ic n="CloudUpload" size={15} /><b>Live API</b></div>
              <p>Drafts and publishing go to the Marqetise server.</p>
            </>
          )}
        </div>
        <div className="a-me">
          <span className="a-av">{initials(session?.name)}</span>
          <div><b>{session?.name}</b><small>{session?.role || 'Owner'}</small></div>
          <button className="a-x" title="Sign out" onClick={logout}><Ic n="LogOut" size={16} /></button>
        </div>
      </div>
    </aside>
  )
}

function Palette({ open, onClose }) {
  const nav = useNavigate(); const { draft } = useAdmin()
  const [q, setQ] = useState(''); const [i, setI] = useState(0)
  const items = useMemo(() => [
    ...NAV.flatMap((g) => g.items.map((it) => ({ t: it.label, sub: g.group, icon: it.icon, to: it.to }))),
    ...getPages(draft).map((p) => ({ t: p.name, sub: 'Edit page', icon: 'FileText', to: '/admin/pages/' + p.id })),
    ...draft.courses.map((c) => ({ t: c.title, sub: 'Course', icon: 'GraduationCap', to: '/admin/academy/' + c.slug })),
  ], [draft])
  const list = items.filter((x) => (x.t + x.sub).toLowerCase().includes(q.toLowerCase())).slice(0, 9)
  useEffect(() => { setI(0) }, [q])
  const go = (x) => { nav(x.to); onClose(); setQ('') }
  return (
    <Modal open={open} onClose={onClose} title="Jump to…">
      <div className="a-cmd">
        <span className="a-search big"><Ic n="Search" size={18} /><input autoFocus placeholder="Search pages, courses, settings…" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'ArrowDown') setI(Math.min(i + 1, list.length - 1)); if (e.key === 'ArrowUp') setI(Math.max(i - 1, 0)); if (e.key === 'Enter' && list[i]) go(list[i]) }} /></span>
        <ul>{list.map((x, k) => <li key={x.to + k}><button className={k === i ? 'on' : ''} onMouseEnter={() => setI(k)} onClick={() => go(x)}><Ic n={x.icon} size={16} /><b>{x.t}</b><small>{x.sub}</small><Ic n="ArrowRight" size={14} /></button></li>)}</ul>
      </div>
    </Modal>
  )
}

function Topbar({ onMenu }) {
  const { theme, setTheme, pending, publish, discard, subs, resetAll, session } = useAdmin()
  const canPublish = !session?.perms || session.perms.includes('publish')
  const loc = useLocation(); const [cmd, setCmd] = useState(false)
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmd(true) } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])
  const crumbs = loc.pathname.split('/').filter(Boolean).slice(1)
  const label = (s) => ({ pages: 'Pages', services: 'Services', academy: 'Academy', team: 'Team & testimonials', 'case-studies': 'Case studies', media: 'Media library', submissions: 'Submissions', bookings: 'Bookings', settings: 'Site settings', users: 'Users & roles' }[s] || s.replace(/-/g, ' '))
  const newCount = subs.filter((s) => s.status === 'New').length
  return (
    <header className="a-top">
      <button className="a-burger" onClick={onMenu} aria-label="Open menu"><Ic n="Menu" size={20} /></button>
      <img className="a-top-mark" src="./mark.png" alt="Marqetise" />
      <nav className="a-crumbs" aria-label="Breadcrumb">
        <Link to="/admin">Admin</Link>
        {crumbs.map((c, i) => <span key={i}><Ic n="ChevronRight" size={14} />{i === crumbs.length - 1 ? <b>{label(c)}</b> : <Link to={'/admin/' + crumbs.slice(0, i + 1).join('/')}>{label(c)}</Link>}</span>)}
        {!crumbs.length && <span><Ic n="ChevronRight" size={14} /><b>Dashboard</b></span>}
      </nav>
      <button className="a-search a-top-search" onClick={() => setCmd(true)}><Ic n="Search" size={16} /><span>Search…</span><kbd>⌘K</kbd></button>
      <div className="a-top-r">
        {isDemoMode() && (
          <span className="demo-chip a-hide-sm">
            Demo mode — data resets
            <button type="button" onClick={() => confirm('Reset demo data to the original Marqetise copy?') && resetAll()}>Reset</button>
          </span>
        )}
        <button className="a-ic" title="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          <AnimatePresence mode="wait" initial={false}><motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><Ic n={theme === 'dark' ? 'Sun' : 'Moon'} size={18} /></motion.span></AnimatePresence>
        </button>
        <Link className="a-ic" to="/admin/submissions" title="Submissions"><Ic n="Bell" size={18} />{newCount > 0 && <i className="a-ping" />}</Link>
        <a className="a-btn a-btn-ghost a-hide-sm" href="./index.html#/" target="_blank" rel="noreferrer"><Ic n="ExternalLink" size={16} /><span>View site</span></a>
        <AnimatePresence>{pending > 0 && <motion.span initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}><Btn variant="ghost" icon="Undo2" className="a-hide-sm" onClick={discard} title="Discard unpublished changes" /></motion.span>}</AnimatePresence>
        <Btn variant={pending ? 'accent' : 'primary'} icon="Rocket" onClick={publish} disabled={!pending || !canPublish} className="a-publish" title={canPublish ? 'Publish' : 'Your role can’t publish'}>
          {pending ? <>Publish<em>{pending}</em></> : 'Published'}
        </Btn>
      </div>
      <Palette open={cmd} onClose={() => setCmd(false)} />
    </header>
  )
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const { toasts } = useAdmin()
  useEffect(() => setOpen(false), [loc.pathname])
  return (
    <div className="a-shell">
      <div className={`a-side-wrap ${open ? 'open' : ''}`}><Sidebar onNav={() => setOpen(false)} /></div>
      <AnimatePresence>{open && <motion.div className="a-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />}</AnimatePresence>
      <div className="a-main">
        <Topbar onMenu={() => setOpen(true)} />
        <AnimatePresence mode="wait">
          <motion.main key={loc.pathname.split('/').slice(0, 3).join('/')} className="a-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28, ease }}>
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
      <div className="a-toasts" aria-live="polite">
        <AnimatePresence>{toasts.map((t) => <motion.div key={t.id} className={`a-toast ${t.kind}`} initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3, ease }}><Ic n={t.kind === 'err' ? 'CircleAlert' : 'CircleCheck'} size={18} />{t.msg}</motion.div>)}</AnimatePresence>
      </div>
    </div>
  )
}
