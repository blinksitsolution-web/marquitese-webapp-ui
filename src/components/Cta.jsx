import { Reveal, Words, Icon } from './motion.jsx'
import { Btn } from './Buttons.jsx'
import { useContent } from '../content/store.js'
import { consultationPath } from '../booking/schedule.js'

export default function Cta({ title = 'Let’s take your brand beyond marketing.', text = 'Tell us where you want to grow — strategy, content, ads or skills — and we’ll map the route.' }) {
  const nav = useContent().settings.navCta
  return (
    <section className="cta" data-section="cta">
      <div className="container">
        <div className="cta-card">
          <div className="cta-orbit" aria-hidden="true"><span /><span /><span /></div>
          <div className="cta-target" aria-hidden="true" />
          <Icon name="Plane" className="cta-plane" size={44} />
          <Words as="h2" text={title} className="cta-title" />
          <Reveal delay={0.2}><p>{text}</p></Reveal>
          <Reveal delay={0.3} className="cta-btns">
            <Btn to={consultationPath(nav)}>{nav?.label || 'Book a consultation'}</Btn>
            <Btn to="/academy" variant="glass" icon="GraduationCap">Explore the Academy</Btn>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
