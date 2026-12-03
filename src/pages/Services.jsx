import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Page, Reveal, Words, Icon, Figure } from '../components/motion.jsx'
import PageHero from '../components/PageHero.jsx'
import { Btn } from '../components/Buttons.jsx'
import Cta from '../components/Cta.jsx'
import { useContent } from '../content/store.js'

export default function Services() {
  const c = useContent(); const p = c.pages.services; const services = c.services
  const { hash } = useLocation()
  const [active, setActive] = useState(services[0]?.slug)
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 700)
  }, [hash])
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    services.forEach((s) => { const el = document.getElementById(s.slug); el && io.observe(el) })
    return () => io.disconnect()
  }, [services])
  const go = (slug) => document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth' })
  return (
    <Page>
      <PageHero visual={{ src: p.hero.image, alt: 'Illustrative: 3D advertising and growth elements' }} chips={(p.hero.chips || []).map((t, i) => ({ t, icon: i === 0 ? 'Megaphone' : undefined }))} eyebrow={p.hero.eyebrow} title={p.hero.title} text={p.hero.text}>
        <Reveal delay={0.4} className="svc-pills">
          {services.map((s) => <button key={s.slug} className="pill" onClick={() => go(s.slug)}><Icon name={s.icon} size={16} />{s.title}</button>)}
        </Reveal>
      </PageHero>
      <section className="section pt0">
        <div className="container svc-layout">
          <aside className="svc-side" aria-label="Services">
            {services.map((s, i) => (
              <button key={s.slug} onClick={() => go(s.slug)} className={active === s.slug ? 'on' : ''}>
                <span>{String(i + 1).padStart(2, '0')}</span>{s.title}
              </button>
            ))}
          </aside>
          <div className="svc-details">
            {services.map((s, i) => (
              <article key={s.slug} id={s.slug} className="svc-detail" data-section={'svc-' + s.slug}>
                <Reveal className="svc-detail-img">
                  <Figure src={s.img} alt={`Illustrative: ${s.title}`} />
                  <span className="svc-detail-n">{String(i + 1).padStart(2, '0')}</span>
                </Reveal>
                <div className="svc-detail-body">
                  <Reveal><span className="svc-ico big"><Icon name={s.icon} size={26} /></span></Reveal>
                  <Words as="h2" text={s.title} className="h3x" />
                  <Reveal delay={0.1}><p className="lead">{s.blurb}</p></Reveal>
                  <ul className="checks">
                    {s.items.map((it, j) => (
                      <Reveal as="li" key={j} delay={0.1 + j * 0.05}><Icon name="Check" size={16} />{it}</Reveal>
                    ))}
                  </ul>
                  <Reveal delay={0.2}><Btn to={`/book?service=${encodeURIComponent(s.slug)}`} variant="ghost">{p.detailCta}</Btn></Reveal>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      {!p.cta?.hidden && <Cta {...p.cta} />}
    </Page>
  )
}
