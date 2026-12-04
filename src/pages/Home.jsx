import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { Page, Reveal, Words, Eyebrow, Icon, Figure, Counter, Placeholder, Val, ease } from '../components/motion.jsx'
import { Btn } from '../components/Buttons.jsx'
import HeroPlane from '../components/HeroPlane.jsx'
import PlaneCursor from '../components/PlaneCursor.jsx'
import Ticket from '../components/Ticket.jsx'
import Cta from '../components/Cta.jsx'
import { useContent, img } from '../content/store.js'
import { consultationPath } from '../booking/schedule.js'

function Hero({ h }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const imgS = useTransform(scrollYProgress, [0, 1], [1.04, 1.14])
  const txtY = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  return (
    <section className="hero" ref={ref} data-section="hero">
      <motion.div className="hero-img" style={{ y: imgY, scale: imgS }}>
        <img src={img(h.image)} alt="Illustrative: hero image" fetchpriority="high" />
      </motion.div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-grain" aria-hidden="true" />
      <HeroPlane />
      <PlaneCursor targetRef={ref} />
      <motion.div className="container hero-content" style={{ y: txtY, opacity: fade }}>
        <Reveal><Eyebrow light>{h.eyebrow}</Eyebrow></Reveal>
        <Words text={h.title} className="hero-title" delay={0.2} accentLast />
        <Reveal delay={0.7}><p className="hero-sub">{h.text}</p></Reveal>
        <Reveal delay={0.85} className="hero-btns">
          {h.cta1?.label && <Btn to={consultationPath(h.cta1)}>{h.cta1.label}</Btn>}
          {h.cta2?.label && <Btn to={h.cta2.to} variant="glass" icon="GraduationCap">{h.cta2.label}</Btn>}
        </Reveal>
      </motion.div>
      <motion.div className="hero-chips" style={{ opacity: fade }} aria-hidden="true">
        {(h.chips || []).map((t, i) => (
          <motion.span key={t + i} className="chip" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 + i * 0.12, duration: 0.6, ease }}>
            <span className="dot" />{t}
          </motion.span>
        ))}
      </motion.div>
      <button className="hero-scroll" aria-label="Scroll to content" onClick={() => document.getElementById('units')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="ArrowDown" size={18} /></button>
      <figcaption className="fig-label hero-label"><Icon name="Sparkles" size={12} />Illustrative · AI-generated</figcaption>
    </section>
  )
}

function Marquee({ m, services }) {
  const items = (m?.items || []).filter(Boolean).length ? m.items.filter(Boolean) : services.map((s) => s.title)
  if (!items.length) return null
  return (
    <div className="marquee" aria-hidden="true" data-section="marquee">
      <div className="marquee-track">
        {[...items, ...items].map((t, i) => <span key={i}>{t}<img src="./mark.png" alt="" /></span>)}
      </div>
    </div>
  )
}

function Units({ u, units }) {
  return (
    <section className="section" id="units" data-section="units">
      <div className="container">
        <div className="sec-head">
          <div>
            <Reveal><Eyebrow>{u.eyebrow}</Eyebrow></Reveal>
            <Words as="h2" text={u.title} className="h2" />
          </div>
          <Reveal delay={0.2}><p className="lead">{u.text}</p></Reveal>
        </div>
        <div className="bento">
          <Reveal className="b-card b-growth">
            <Link to="/services" className="b-link">
              <div className="b-top"><span className="badge badge-live"><span className="dot" />{units[0].status}</span><Icon name="ArrowUpRight" className="b-arrow" /></div>
              <h3>{units[0].name}</h3>
              <p>{units[0].desc}</p>
              <Figure src={units[0].img} alt={`Illustrative: ${units[0].short}`} className="b-img" />
            </Link>
          </Reveal>
          <Reveal className="b-card b-academy" delay={0.1}>
            <Link to="/academy" className="b-link">
              <div className="b-top"><span className="badge badge-orange"><span className="dot" />{units[1].status}</span><Icon name="ArrowUpRight" className="b-arrow" /></div>
              <h3>{units[1].name}</h3>
              <p>{units[1].desc}</p>
              <Figure src={units[1].img} alt={`Illustrative: ${units[1].short}`} className="b-img" />
            </Link>
          </Reveal>
          <Reveal className="b-card b-tag" delay={0.15}>
            <span className="b-quote-mark">“</span>
            <p className="b-tagline">{u.tagline}</p>
            <p className="b-small">{u.taglineNote}</p>
          </Reveal>
          <Reveal className="b-card b-cyber" delay={0.2}>
            <Link to="/cybersecurity" className="b-link">
              <div className="b-top"><span className="badge badge-dev"><Icon name="Hourglass" size={13} />{units[2].status}</span><Icon name="ArrowUpRight" className="b-arrow" /></div>
              <h3>{units[2].name}</h3>
              <p>{units[2].summary || units[2].desc}</p>
              <img src={img(units[2].img)} alt="" className="b-cyber-img" loading="lazy" />
            </Link>
          </Reveal>
          <Reveal className="b-card b-nums" delay={0.25}>
            {(u.stats || []).map((st, i) => <div key={i}><b><Counter to={Number(st.n) || 0} /></b><span>{st.label}</span></div>)}
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function ServiceList({ c, services }) {
  const [active, setActive] = useState(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  return (
    <section className="section svc-sec" data-section="services">
      <div className="container">
        <div className="sec-head">
          <div>
            <Reveal><Eyebrow>{c.eyebrow}</Eyebrow></Reveal>
            <Words as="h2" text={c.title} className="h2" />
          </div>
          <Reveal delay={0.2}><Btn to={c.cta?.to || '/services'} variant="ghost">{c.cta?.label}</Btn></Reveal>
        </div>
        <ul className="svc-list" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: e.clientX - r.left, y: e.clientY - r.top }) }} onMouseLeave={() => setActive(null)}>
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={i * 0.05} onMouseEnter={() => setActive(i)}>
              <Link to={`/services#${s.slug}`} className={`svc-row ${active === i ? 'on' : ''}`}>
                <span className="svc-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="svc-ico"><Icon name={s.icon} size={22} /></span>
                <span className="svc-t">{s.title}</span>
                <span className="svc-b">{s.blurb}</span>
                <span className="svc-go"><Icon name="ArrowRight" size={18} /></span>
              </Link>
            </Reveal>
          ))}
          <AnimatePresence>
            {active !== null && (
              <motion.div className="svc-float" key="f" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, x: pos.x - 150, y: pos.y - 110 }} exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }} aria-hidden="true">
                <img src={img(services[active]?.img)} alt="" />
              </motion.div>
            )}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}

function Approach({ a }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%'])
  const steps = a.steps || []
  return (
    <section className="section approach" ref={ref} data-section="approach">
      <div className="container approach-grid">
        <div className="approach-img">
          <motion.div style={{ y }} className="approach-par">
            <Figure src={a.image} alt="Illustrative: a creative team planning around a storyboard" />
          </motion.div>
          <motion.div className="float-card" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 0.8, ease }}>
            <Icon name="Quote" size={18} />
            <p>{a.quote}</p>
          </motion.div>
        </div>
        <div>
          <Reveal><Eyebrow>{a.eyebrow}</Eyebrow></Reveal>
          <Words as="h2" text={a.title} className="h2" />
          <Reveal delay={0.15}><p className="lead">{a.text}</p></Reveal>
          <div className="steps">
            {steps.map((s, i) => (
              <Reveal key={i} delay={0.1 + i * 0.08} className="step">
                <span className="step-ico"><Icon name={s.icon} size={20} /></span>
                <div><h4>{s.t}</h4><p>{s.d}</p></div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function AcademyTeaser({ c, courses }) {
  return (
    <section className="section academy-teaser" data-section="academy">
      <div className="container">
        <div className="sec-head">
          <div>
            <Reveal><Eyebrow light>{c.eyebrow}</Eyebrow></Reveal>
            <Words as="h2" text={c.title} className="h2 light" />
          </div>
          <Reveal delay={0.2}><Btn to={c.cta?.to || '/academy'} variant="glass">{c.cta?.label}</Btn></Reveal>
        </div>
        <div className="tickets">
          {courses.map((c, i) => <Ticket key={c.slug} c={c} i={i} />)}
        </div>
      </div>
    </section>
  )
}

function Work({ w, cases, testi }) {
  return (
    <section className="section" data-section="work">
      <div className="container">
        <div className="sec-head">
          <div>
            <Reveal><Eyebrow>{w.eyebrow}</Eyebrow></Reveal>
            <Words as="h2" text={w.title} className="h2" />
          </div>
          <Reveal delay={0.2}><p className="lead">{w.text}</p></Reveal>
        </div>
        <div className="work-grid">
          {cases.map((cs, i) => (
            <Reveal key={cs.id || i} delay={i * 0.1} className="work-card">
              <Figure src={cs.img} alt={`${cs.concept ? 'Concept mockup' : 'Case study'}: ${cs.title}`} label={cs.concept ? 'Concept mockup · AI-generated' : ''} />
              <div className="work-meta">
                <span className="work-tag">{cs.tag}</span>
                <h3>{cs.title}</h3>
                {cs.client || cs.results ? <p>{[cs.client, cs.results].filter(Boolean).join(' — ')}</p> : <p><Placeholder>Client name, brief and results — to be provided</Placeholder></p>}
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="testi">
          <Icon name="Quote" size={36} className="testi-q" />
          <p className="testi-text"><Val v={testi?.quote} ph="Client testimonial — to be provided" /></p>
          <div className="testi-who"><span className="avatar-ph"><Icon name="User" size={18} /></span><div><b>{testi?.name || 'Client name'}</b><small>{[testi?.role, testi?.company].filter(Boolean).join(', ') || 'Role, company'}</small></div></div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  const c = useContent(); const p = c.pages.home
  const show = (k) => !p[k]?.hidden
  return (
    <Page>
      {show('hero') && <Hero h={p.hero} />}
      {show('marquee') && <Marquee m={p.marquee} services={c.services} />}
      {show('units') && <Units u={p.units} units={c.units} />}
      {show('services') && <ServiceList c={p.services} services={c.services} />}
      {show('approach') && <Approach a={p.approach} />}
      {show('academy') && <AcademyTeaser c={p.academy} courses={c.courses} />}
      {show('work') && <Work w={p.work} cases={c.caseStudies.filter((x) => x.status !== 'Draft')} testi={c.testimonials.find((t) => t.published)} />}
      {show('cta') && <Cta {...p.cta} />}
    </Page>
  )
}
