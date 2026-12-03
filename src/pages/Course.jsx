import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, Reveal, Words, Eyebrow, Icon, Figure, ease } from '../components/motion.jsx'
import { Btn } from '../components/Buttons.jsx'
import Cta from '../components/Cta.jsx'
import NotFound from './NotFound.jsx'
import { useContent, img } from '../content/store.js'

function Module({ m, i, label, open, toggle }) {
  return (
    <Reveal className={`mod ${open ? 'open' : ''}`} delay={i * 0.04}>
      <button className="mod-head" aria-expanded={open} onClick={toggle}>
        <span className="mod-n">{label} {i + 1}</span>
        <span className="mod-t">{m.title}</span>
        <span className="mod-c">{m.items.length} topics</span>
        <span className="mod-ico"><Icon name="Plus" size={18} /></span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="mod-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }}>
            <ul>
              {m.items.map((it, k) => <li key={k} className={it.startsWith('Practical') ? 'practical' : ''}>{it.startsWith('Practical') ? <Icon name="Wrench" size={15} /> : <Icon name="Check" size={15} />}{it}</li>)}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </Reveal>
  )
}

const fmt = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
function nextCohort(c) {
  const k = (c.cohorts || []).find((x) => x.start && x.status !== 'Closed')
  return k ? `${k.name}: ${fmt(k.start)}${k.end ? ' – ' + fmt(k.end) : ''}` : ''
}

export default function Course() {
  const { slug } = useParams()
  const content = useContent(); const courses = content.courses; const pc = content.pages.course
  const c = courses.find((x) => x.slug === slug)
  const [open, setOpen] = useState(0)
  if (!c) return <NotFound />
  const other = courses.find((x) => x.slug !== slug)
  const topics = c.modules.reduce((n, m) => n + m.items.length, 0)
  return (
    <Page>
      <section className="course-hero" data-section="hero">
        <div className="course-hero-bg" aria-hidden="true"><img src={img(c.img)} alt="" /></div>
        <div className="container course-hero-in">
          <Reveal><Link to="/academy" className="back"><Icon name="ArrowLeft" size={16} />Academy</Link></Reveal>
          <Reveal delay={0.05}><Eyebrow light>Course · {c.code}</Eyebrow></Reveal>
          <Words text={c.title} className="course-title" delay={0.1} />
          <Reveal delay={0.3}><p className="course-purpose">{c.purpose}</p></Reveal>
          <Reveal delay={0.4} className="course-facts">
            <div><Icon name="Wallet" size={18} /><small>Price</small><b>{c.price}</b></div>
            <div><Icon name="Clock3" size={18} /><small>Duration</small><b>{c.duration}</b></div>
            <div><Icon name="MonitorPlay" size={18} /><small>Delivery</small><b>{c.delivery}</b></div>
            <div><Icon name="Layers" size={18} /><small>{c.unitLabel === 'Week' ? 'Weeks' : c.unitLabel + 's'} · topics</small><b>{c.modules.length} · {topics}</b></div>
          </Reveal>
        </div>
      </section>
      <section className="section" data-section="curriculum">
        <div className="container course-layout">
          <div>
            <Reveal><Eyebrow>Curriculum</Eyebrow></Reveal>
            <Words as="h2" text={c.unitLabel === 'Week' ? 'Week by week.' : 'Part by part.'} className="h2" />
            <Reveal className="mod-tools"><button className="link-btn" onClick={() => setOpen(open === 'all' ? null : 'all')}>{open === 'all' ? 'Collapse all' : 'Expand all'}</button></Reveal>
            <div className="mods">
              {c.modules.map((m, i) => (
                <Module key={i} m={m} i={i} label={c.unitLabel} open={open === 'all' || open === i} toggle={() => setOpen(open === i ? null : i)} />
              ))}
            </div>
          </div>
          <aside className="enrol">
            <Reveal className="enrol-card">
              <Figure src={c.img} alt={`Illustrative: ${c.title}`} />
              <div className="enrol-body">
                <small>Course fee</small>
                <b className="enrol-price">{c.price}</b>
                <ul>
                  <li><Icon name="Clock3" size={16} />{c.duration}</li>
                  <li><Icon name="MonitorPlay" size={16} />{c.delivery}</li>
                  <li><Icon name="Calendar" size={16} />{nextCohort(c) ? <span>{nextCohort(c)}</span> : <span className="ph">Next cohort date — to be provided</span>}</li>
                </ul>
                <Btn to="/contact" icon="Ticket">{pc.enrolCta}</Btn>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
      {other && (
        <section className="section pt0">
          <div className="container">
            <Reveal>
              <Link to={`/academy/${other.slug}`} className="next-course">
                <small>Next flight</small>
                <span>{other.title}</span>
                <span className="next-meta">{other.duration} · {other.price}</span>
                <Icon name="ArrowUpRight" size={28} />
              </Link>
            </Reveal>
          </div>
        </section>
      )}
      {!pc.cta?.hidden && <Cta {...pc.cta} />}
    </Page>
  )
}
