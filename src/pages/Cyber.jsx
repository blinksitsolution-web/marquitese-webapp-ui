import { Page, Reveal, Words, Eyebrow, Icon, Figure } from '../components/motion.jsx'
import { Btn } from '../components/Buttons.jsx'
import { useContent, img, addSubmission } from '../content/store.js'
import { isDemoMode } from '../api/mode.js'
import { useState } from 'react'

export default function Cyber() {
  const p = useContent().pages.cyber
  const stages = p.stages.items || []
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    setErr('')
    try {
      await addSubmission({ type: 'waitlist', name: f.get('name'), email: f.get('email'), interest: 'Cybersecurity' })
      setSent(true)
      form.reset()
    } catch (ex) { setErr(ex.message || 'Could not join the list.') }
  }
  return (
    <Page className="cyber-page">
      <section className="cyber-hero" data-section="hero">
        <div className="cyber-bg" aria-hidden="true"><img src={img(p.hero.image)} alt="" /></div>
        <div className="container cyber-in">
          <Reveal><span className="badge badge-dev big"><Icon name="Hourglass" size={14} />{p.hero.badge}</span></Reveal>
          <Words text={p.hero.title} className="cyber-title" delay={0.1} />
          <Reveal delay={0.3}><p className="cyber-text">{p.hero.text}</p></Reveal>
          <Reveal delay={0.4}><p className="cyber-note"><Icon name="Info" size={16} />{p.hero.note}</p></Reveal>
        </div>
      </section>
      <section className="section cyber-stages" data-section="stages">
        <div className="container">
          <Reveal><Eyebrow light>{p.stages.eyebrow}</Eyebrow></Reveal>
          <Words as="h2" text={p.stages.title} className="h2 light" />
          <div className="stages">
            {stages.map((s, i) => (
              <Reveal key={i} delay={i * 0.1} className="stage">
                <div className="stage-top"><span className="stage-ico"><Icon name={s.icon} size={22} /></span><span className={`stage-s ${s.s === 'Later' ? 'later' : ''}`}>{s.s}</span></div>
                <h3>{s.t}</h3><p>{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="section cyber-wait" data-section="waitlist">
        <div className="container wait-grid">
          <Reveal className="wait-img"><Figure src={p.hero.image} alt="Illustrative: a glass shield with a padlock" /></Reveal>
          <Reveal className="wait-card glass-dark" delay={0.1}>
            <Icon name="Bell" size={22} className="wait-ico" />
            <h3>{p.waitlist.title}</h3>
            <p>{p.waitlist.text}</p>
            <form className="form" onSubmit={submit} aria-label="Cybersecurity waitlist">
              <label><span>Name</span><input name="name" required type="text" placeholder="Your name" /></label>
              <label><span>Email</span><input name="email" required type="email" placeholder="you@company.com" /></label>
              <Btn type="submit" icon="Send">{p.waitlist.button}</Btn>
              <p className="form-note" aria-live="polite">{err || (sent ? (isDemoMode() ? 'Thanks — you’re on the list (saved to the admin inbox in this browser).' : 'Thanks — you’re on the list.') : (isDemoMode() ? 'Demo mode: sign-ups are saved to the admin inbox in this browser, not emailed yet.' : 'Your details are stored for the team. This form does not send email.'))}</p>
            </form>
          </Reveal>
        </div>
      </section>
    </Page>
  )
}
