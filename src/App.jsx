import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useEffect } from 'react'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Services from './pages/Services.jsx'
import Academy from './pages/Academy.jsx'
import Course from './pages/Course.jsx'
import Cyber from './pages/Cyber.jsx'
import Contact from './pages/Contact.jsx'
import Book from './pages/Book.jsx'
import NotFound from './pages/NotFound.jsx'
import { useContent, isPreview } from './content/store.js'
import DemoBadge from './components/DemoBadge.jsx'

function useSiteSettings() {
  const { settings } = useContent()
  useEffect(() => {
    const r = document.documentElement.style
    if (settings.colors?.primary) r.setProperty('--blue', settings.colors.primary)
    if (settings.colors?.accent) { r.setProperty('--orange', settings.colors.accent); r.setProperty('--orange-600', `color-mix(in srgb, ${settings.colors.accent} 88%, black)`) }
    if (settings.seo?.title) document.title = settings.seo.title
    const m = document.querySelector('meta[name=description]'); if (m && settings.seo?.description) m.setAttribute('content', settings.seo.description)
  }, [settings])
}

// Inside the admin preview iframe: scroll to + highlight the section being edited.
function usePreviewBridge() {
  useEffect(() => {
    if (!isPreview) return
    document.documentElement.classList.add('is-preview')
    const on = (e) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'marq:focus') return
      const el = document.querySelector(`[data-section="${e.data.section}"]`)
      if (!el) return
      // scroll only this document (scrollIntoView would also scroll the admin page around the iframe)
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - (el.dataset.section === 'hero' ? 0 : 70)), behavior: e.data.instant ? 'auto' : 'smooth' })
      el.classList.remove('edit-flash'); void el.offsetWidth; el.classList.add('edit-flash')
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])
}

function AdminRedirect() {
  useEffect(() => { window.location.replace('./admin.html#' + window.location.hash.slice(1)) }, [])
  return null
}

export default function App() {
  const location = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])
  useSiteSettings(); usePreviewBridge()
  if (location.pathname.startsWith('/admin')) return <AdminRedirect />
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <DemoBadge />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/academy/:slug" element={<Course />} />
          <Route path="/cybersecurity" element={<Cyber />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/book" element={<Book />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </MotionConfig>
  )
}
