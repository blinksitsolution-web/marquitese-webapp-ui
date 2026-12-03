import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Page, Reveal, Words, Eyebrow, Icon, Figure, Val, ease } from '../components/motion.jsx'
import Cta from '../components/Cta.jsx'
import { useContent, img } from '../content/store.js'

function NameCycler({ names }) {
  const NAMES = names?.length ? names : ['marqetise']
  const last = NAMES.length - 1
  const reduce = useReducedMotion()
  const [i, setI] = useState(reduce ? last : 0)
  useEffect(() => {
    if (reduce || i >= last) return
    const t = setTimeout(() => setI(i + 1), i === 0 ? 1300 : 1000)
    return () => clearTimeout(t)
  }, [i, reduce, last])
  return (
    <span className="cycler" aria-label={NAMES.join(', then ')}>
      <AnimatePresence mode="wait">
        <motion.span key={i} className={i === last ? 'cycler-final' : 'cycler-old'}
          initial={{ y: '100%', opacity: 0, filter: 'blur(6px)' }} animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-100%', opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.5, ease }} aria-hidden="true">
          {NAMES[Math.min(i, last)]}{i >= last && <span className="cycler-dot" />}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Timeline({ t: sec, timeline }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const top = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const h = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  return (
    <section className="section" data-section="timeline">
      <div className="container narrow">
        <Reveal><Eyebrow>{sec.eyebrow}</Eyebrow></Reveal>
        <Words as="h2" text={sec.title} className="h2" />
        <div className="tl" ref={ref}>
          <div className="tl-rail" aria-hidden="true"><motion.div className="tl-fill" style={{ height: h }} /></div>
          <motion.div className="tl-plane" style={{ top }} aria-hidden="true"><Icon name="Plane" size={20} /></motion.div>
          {timeline.map((t, i) => (
            <Reveal key={i} className={`tl-item ${i === timeline.length - 1 ? 'final' : ''}`} delay={0.05}>
              <span className="tl-dot" aria-hidden="true" />
              <small>{t.date}</small>
              <h3>{t.name}</h3>
              <p>{t.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function About() {
  const c = useContent(); const p = c.pages.about
  const show = (k) => !p[k]?.hidden
  return (
    <Page>
      <section className="phero about-hero" data-section="hero">
        <div className="phero-grid" aria-hidden="true" />
        <div className="phero-blob" aria-hidden="true" />
        <div className="container">
          <Reveal><Eyebrow>{p.hero.eyebrow}</Eyebrow></Reveal>
          <h1 className="phero-title about-title">{p.hero.prefix} <NameCycler key={(p.hero.names || []).join('|')} names={p.hero.names} /></h1>
          <Reveal delay={0.3}><p className="phero-text">{p.hero.text}</p></Reveal>
        </div>
      </section>

      {show('banner') && <section className="section pt0" data-section="banner">
        <div className="container">
          <Reveal className="about-banner">
            <Figure src={p.banner.image} alt="Illustrative: a creative team collaborating around a storyboard wall" eager />
            <div className="about-banner-card glass">
              <small>Established</small><b>{p.banner.established}</b>
              <small>Marqetise brand adopted</small><b>{p.banner.adopted}</b>
            </div>
          </Reveal>
        </div>
      </section>}

      {show('vision') && <section className="section pt0" data-section="vision">
        <div className="container vm-grid">
          <Reveal className="vm-card vm-vision">
            <span className="vm-ico"><Icon name="Eye" size={22} /></span>
            <h3>Vision</h3><p>{p.vision.vision}</p>
          </Reveal>
          <Reveal className="vm-card vm-mission" delay={0.1}>
            <span className="vm-ico"><Icon name="Flag" size={22} /></span>
            <h3>Mission</h3><p>{p.vision.mission}</p>
          </Reveal>
          <Reveal className="vm-card vm-pos" delay={0.2}>
            <span className="vm-ico"><Icon name="Navigation" size={22} /></span>
            <h3>Brand positioning</h3><p>{p.vision.positioning}</p><p className="muted">{p.vision.principle}</p>
          </Reveal>
        </div>
      </section>}

      {show('timeline') && <Timeline t={p.timeline} timeline={c.timeline} />}

      {show('values') && <section className="section values-sec" data-section="values">
        <div className="container">
          <div className="sec-head">
            <div>
              <Reveal><Eyebrow light>{p.values.eyebrow}</Eyebrow></Reveal>
              <Words as="h2" text={p.values.title} className="h2 light" />
            </div>
          </div>
          <div className="values">
            {c.values.map((v, i) => (
              <Reveal key={i} delay={i * 0.06} className="value">
                <span className="value-ico"><Icon name={v.icon} size={24} /></span>
                <span className="value-n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{v.name}</h3><p>{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>}

      {show('priorities') && <section className="section" data-section="priorities">
        <div className="container">
          <div className="sec-head">
            <div>
              <Reveal><Eyebrow>{p.priorities.eyebrow}</Eyebrow></Reveal>
              <Words as="h2" text={p.priorities.title} className="h2" />
            </div>
            <Reveal delay={0.2}><p className="lead">{p.priorities.text}</p></Reveal>
          </div>
          <div className="prio">
            {c.units.map((u, i) => (
              <Reveal key={u.key} delay={i * 0.08} className="prio-card">
                <span className={`badge ${u.key === 'cyber' ? 'badge-dev' : u.key === 'academy' ? 'badge-orange' : 'badge-live'}`}><span className="dot" />{u.status}</span>
                <h3>{u.name}</h3>
                <p>{u.focus}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>}

      {show('team') && <section className="section pt0" data-section="team">
        <div className="container">
          <div className="sec-head">
            <div>
              <Reveal><Eyebrow>{p.team.eyebrow}</Eyebrow></Reveal>
              <Words as="h2" text={p.team.title} className="h2" />
            </div>
            <Reveal delay={0.2}><p className="lead">{p.team.text}</p></Reveal>
          </div>
          <div className="team">
            {c.team.filter((m) => m.visible !== false).map((m, n) => (
              <Reveal key={m.id || n} delay={n * 0.06} className="team-card">
                {m.photo ? <div className="team-ph has-photo"><img src={img(m.photo)} alt={m.name || 'Team member'} /></div>
                  : <div className="team-ph"><Icon name="User" size={40} /><span>Photo to be provided</span></div>}
                <h4><Val v={m.name} ph={`Team member ${n + 1}`} /></h4>
                <small><Val v={m.role} ph="Role — to be provided" /></small>
              </Reveal>
            ))}
          </div>
        </div>
      </section>}
      {show('cta') && <Cta {...p.cta} />}
    </Page>
  )
}
