import { Page, Reveal, Words, Eyebrow, Icon, Figure, Counter } from '../components/motion.jsx'
import PageHero from '../components/PageHero.jsx'
import Ticket from '../components/Ticket.jsx'
import { Btn } from '../components/Buttons.jsx'
import Cta from '../components/Cta.jsx'
import { useContent } from '../content/store.js'

export default function Academy() {
  const c = useContent(); const p = c.pages.academy; const courses = c.courses
  const show = (k) => !p[k]?.hidden
  return (
    <Page>
      <PageHero visual={{ src: p.hero.image, alt: 'Illustrative: a learner designing on a laptop' }} chips={(p.hero.chips || []).map((t, i) => ({ t, icon: i === 0 ? 'MonitorPlay' : undefined }))} eyebrow={p.hero.eyebrow} title={p.hero.title} text={p.hero.text}>
        <Reveal delay={0.45} className="hero-btns dark-btns">
          <Btn variant="primary" icon="Ticket" onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })}>{p.hero.cta}</Btn>
        </Reveal>
      </PageHero>
      {show('banner') && <section className="section pt0" data-section="banner">
        <div className="container">
          <Reveal className="academy-banner">
            <Figure src={p.banner.image} alt="Illustrative: learners working together on laptops with a facilitator" eager />
            <div className="academy-stats glass">
              {(p.banner.stats || []).map((st, i) => <div key={i}><b>{/^\d+$/.test(st.v) ? <Counter to={Number(st.v)} /> : st.v}</b><span>{st.label}</span></div>)}
            </div>
          </Reveal>
        </div>
      </section>}
      <section className="section academy-teaser" id="courses" data-section="courses">
        <div className="container">
          <div className="sec-head">
            <div>
              <Reveal><Eyebrow light>{p.courses.eyebrow}</Eyebrow></Reveal>
              <Words as="h2" text={p.courses.title} className="h2 light" />
            </div>
          </div>
          <div className="tickets">{courses.map((c, i) => <Ticket key={c.slug} c={c} i={i} />)}</div>
        </div>
      </section>
      {show('why') && <section className="section" data-section="why">
        <div className="container acad-why">
          <div>
            <Reveal><Eyebrow>{p.why.eyebrow}</Eyebrow></Reveal>
            <Words as="h2" text={p.why.title} className="h2" />
            <Reveal delay={0.1}><p className="lead">{p.why.text}</p></Reveal>
          </div>
          <div className="acad-feats">
            {(p.why.feats || []).map((f, k) => (
              <Reveal key={k} delay={k * 0.08} className="acad-feat">
                <span className="step-ico"><Icon name={f.icon} size={20} /></span><h4>{f.t}</h4><p>{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>}
      {show('gallery') && <section className="section pt0" data-section="gallery">
        <div className="container gallery">
          <Reveal className="g1"><Figure src={p.gallery.images?.[0]} alt="Illustrative: a learner designing on a laptop" /></Reveal>
          <Reveal className="g2" delay={0.1}><Figure src={p.gallery.images?.[1]} alt="Illustrative: filming a storyteller with a smartphone" /></Reveal>
          <Reveal className="g3" delay={0.2}>
            <div className="ph-box"><Icon name="Image" size={28} /><b>Classroom photos</b><span>{p.gallery.placeholder}</span></div>
          </Reveal>
        </div>
      </section>}
      {show('cta') && <Cta {...p.cta} />}
    </Page>
  )
}
