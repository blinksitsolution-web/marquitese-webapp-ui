import { useState } from 'react'
import { Page, Reveal, Icon, Val } from '../components/motion.jsx'
import PageHero from '../components/PageHero.jsx'
import { Btn } from '../components/Buttons.jsx'
import { useContent, addSubmission } from '../content/store.js'
import { isDemoMode } from '../api/mode.js'

export default function Contact() {
  const c = useContent(); const p = c.pages.contact; const contact = c.settings.contact
  const ICO = { 'Digital Growth': 'TrendingUp', Academy: 'GraduationCap', Cybersecurity: 'ShieldCheck', Workshop: 'Presentation' }
  const opts = (p.form.interests || []).map((t) => ({ t, i: ICO[t] || 'Sparkles' }))
  const [interest, setInterest] = useState(opts[0]?.t)
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    setErr('')
    try {
      await addSubmission({ type: 'contact', interest, name: f.get('name'), email: f.get('email'), phone: f.get('phone'), company: f.get('company'), message: f.get('message') })
      setSent(true)
      form.reset()
    } catch (ex) { setErr(ex.message || 'Could not send your message.') }
  }
  return (
    <Page>
      <PageHero orbit eyebrow={p.hero.eyebrow} title={p.hero.title} text={p.hero.text} />
      <section className="section pt0" data-section="form">
        <div className="container contact-grid">
          <Reveal className="contact-form-card">
            <form className="form" onSubmit={submit} aria-label="Contact form">
              <fieldset className="chips-field">
                <legend>I’m interested in</legend>
                <div className="chips-row">
                  {opts.map((o) => (
                    <button type="button" key={o.t} aria-pressed={interest === o.t} className={`sel-chip ${interest === o.t ? 'on' : ''}`} onClick={() => setInterest(o.t)}>
                      <Icon name={o.i} size={16} />{o.t}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="form-2">
                <label><span>Full name</span><input name="name" required type="text" placeholder="Your name" autoComplete="name" /></label>
                <label><span>Email</span><input name="email" required type="email" placeholder="you@company.com" autoComplete="email" /></label>
              </div>
              <div className="form-2">
                <label><span>Phone / WhatsApp</span><input name="phone" type="tel" placeholder="+233 …" autoComplete="tel" /></label>
                <label><span>Business / brand</span><input name="company" type="text" placeholder="Brand name (optional)" /></label>
              </div>
              <label><span>Message</span><textarea name="message" rows="5" placeholder="What would you like to achieve?" /></label>
              <Btn type="submit" icon="Send">{p.form.button}</Btn>
              <p className="form-note" aria-live="polite">{err || (sent ? (isDemoMode() ? 'Thanks — your message is in the admin inbox (demo, this browser).' : 'Thanks — your message has been received.') : (isDemoMode() ? 'Demo mode: this form is saved to the admin inbox in this browser. Nothing is emailed.' : p.form.note))}</p>
            </form>
          </Reveal>
          <div className="contact-side">
            <div data-section="details" className="contact-details">
            {[
              { i: 'Mail', t: 'Email', v: contact.email },
              { i: 'Phone', t: 'Phone / WhatsApp', v: contact.phone },
              { i: 'MapPin', t: 'Location', v: contact.location },
              { i: 'Clock3', t: 'Hours', v: contact.hours },
            ].map((c, k) => (
              <Reveal key={k} delay={k * 0.06} className="contact-item">
                <span className="step-ico"><Icon name={c.i} size={20} /></span>
                <div><small>{c.t}</small><Val v={c.v} ph={`${c.t} — to be provided`} /></div>
              </Reveal>
            ))}
            </div>
            <Reveal className="map-ph" delay={0.3} data-section="map">
              <div className="map-grid" aria-hidden="true" />
              <span className="map-pin"><span /></span>
              <p>{p.map.label}</p>
            </Reveal>
          </div>
        </div>
      </section>
    </Page>
  )
}
