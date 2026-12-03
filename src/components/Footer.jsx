import { Link } from 'react-router-dom'
import { Icon, Val } from './motion.jsx'
import { useContent } from '../content/store.js'

export default function Footer() {
  const c = useContent(); const contact = c.settings.contact; const courses = c.courses
  const socials = c.settings.socials || []; const anyUrl = socials.some((s) => s.url)
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <img src="./logo-white.png" alt="Marqetise" className="footer-logo" />
            <p>{c.brand.positioning}</p>
            <p className="footer-tag"><span className="dot" /> {c.settings.tagline}</p>
          </div>
          <div className="footer-cols">
            <div>
              <h4>Company</h4>
              <Link to="/about">About</Link><Link to="/services">Services</Link><Link to="/book">Book a consultation</Link><Link to="/contact">Contact</Link>
            </div>
            <div>
              <h4>Academy</h4>
              <Link to="/academy">All courses</Link>
              {courses.map((k) => <Link key={k.slug} to={`/academy/${k.slug}`}>{k.title}</Link>)}
            </div>
            <div>
              <h4>Get in touch</h4>
              <span className="f-row"><Icon name="Mail" size={15} /><Val v={contact.email} ph="Email — to be provided" /></span>
              <span className="f-row"><Icon name="Phone" size={15} /><Val v={contact.phone} ph="Phone — to be provided" /></span>
              <span className="f-row"><Icon name="MapPin" size={15} /><Val v={contact.location} ph="Location — to be provided" /></span>
            </div>
          </div>
        </div>
        <div className="footer-socials" aria-label="Social links (placeholders)">
          {socials.map((s, i) => <a key={i} href={s.url || '#'} target={s.url ? '_blank' : undefined} rel="noreferrer" onClick={(e) => !s.url && e.preventDefault()} className="soc">{s.name} <Icon name="ArrowUpRight" size={14} /></a>)}
          {!anyUrl && <span className="ph">Social links to be provided</span>}
        </div>
        <div className="footer-giant" aria-hidden="true">marqetise</div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {c.settings.siteName}. All rights reserved.</span>
          <span>{c.settings.footerNote}</span>
        </div>
      </div>
    </footer>
  )
}
