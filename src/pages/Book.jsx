import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Page, Reveal, Icon } from '../components/motion.jsx'
import PageHero from '../components/PageHero.jsx'
import { Btn } from '../components/Buttons.jsx'
import { useContent } from '../content/store.js'
import { api } from '../api/client.js'
import { isDemoMode } from '../api/mode.js'
import { DEMO_DB_KEY } from '../api/browserDemo.js'
import { accraToday, dayClosed, monthMatrix, shiftMonth, slotEnd } from '../booking/schedule.js'

const STEPS = [
  { id: 'service', label: 'Service', icon: 'Megaphone' },
  { id: 'date', label: 'Date', icon: 'Calendar' },
  { id: 'time', label: 'Time', icon: 'Clock3' },
  { id: 'details', label: 'Details', icon: 'User' },
  { id: 'confirm', label: 'Confirm', icon: 'CircleCheck' },
]
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function formatDay(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function openDaysLabel(settings) {
  if (!settings) return ''
  const order = [1, 2, 3, 4, 5, 6, 0]
  const names = order.filter((n) => settings.workingDays.includes(n)).map((n) => DAY_NAME[n].slice(0, 3))
  return `${names.join(', ')} · ${settings.dayStart}–${settings.dayEnd}`
}

function Calendar({ month, selected, settings, onMonth, onSelect }) {
  const cells = monthMatrix(month)
  const today = accraToday()
  const [y, m] = month.split('-').map(Number)
  const label = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  return (
    <div className="bk-cal">
      <div className="bk-cal-head">
        <button type="button" aria-label="Previous month" onClick={() => onMonth(shiftMonth(month, -1))} disabled={month <= today.slice(0, 7)}><Icon name="ChevronLeft" size={18} /></button>
        <b>{label}</b>
        <button type="button" aria-label="Next month" onClick={() => onMonth(shiftMonth(month, 1))}><Icon name="ChevronRight" size={18} /></button>
      </div>
      <div className="bk-cal-grid" role="grid" aria-label={label}>
        {WEEK.map((d) => <span key={d} className="bk-dow" role="columnheader">{d}</span>)}
        {cells.map((iso, i) => {
          if (!iso) return <span key={'e' + i} />
          const closed = dayClosed(iso, settings) || iso < today
          const on = iso === selected
          return (
            <button key={iso} type="button" role="gridcell" disabled={closed} aria-pressed={on} aria-label={formatDay(iso)} className={`bk-day ${on ? 'on' : ''} ${iso === today ? 'today' : ''}`} onClick={() => onSelect(iso)}>
              {Number(iso.slice(-2))}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Book() {
  const services = useContent().services || []
  const [params] = useSearchParams()
  const [settings, setSettings] = useState(null)
  const [step, setStep] = useState(0)
  const [service, setService] = useState('')
  const [month, setMonth] = useState(() => accraToday().slice(0, 7))
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState([])
  const [slotsNote, setSlotsNote] = useState('')
  const [time, setTime] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(null)
  const [tick, setTick] = useState(0)
  const skipScroll = useRef(true)

  const bookable = useMemo(() => {
    if (!settings?.serviceSlugs?.length) return services
    return services.filter((s) => settings.serviceSlugs.includes(s.slug))
  }, [services, settings])
  const chosen = bookable.find((s) => s.slug === service) || services.find((s) => s.slug === service)

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false
      return undefined
    }
    const frame = requestAnimationFrame(() => {
      const panel = document.getElementById('book-panel')
      if (!panel) return
      const header = 92
      const badge = document.querySelector('.demo-badge')
      const badgeSpace = badge ? Math.ceil(badge.getBoundingClientRect().height) + 20 : 16
      const bottomLimit = window.innerHeight - badgeSpace
      const actions = done ? document.getElementById('book-actions') : null
      const panelRect = panel.getBoundingClientRect()
      const focus = actions && panelRect.height > bottomLimit - header ? actions : panel
      const rect = focus.getBoundingClientRect()
      let delta = 0
      if (rect.bottom > bottomLimit) delta = rect.bottom - bottomLimit
      if (rect.top - delta < header) delta = rect.top - header
      if (Math.abs(delta) > 4) {
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [step, done])

  useEffect(() => {
    let cancel = false
    api.getBookingSettings().then((res) => { if (!cancel) setSettings(res.settings) }).catch((e) => { if (!cancel) setErr(e.message || 'Could not load the booking calendar.') })
    return () => { cancel = true }
  }, [])

  useEffect(() => {
    const wanted = params.get('service')
    if (wanted && bookable.some((s) => s.slug === wanted)) {
      setService(wanted)
      setStep((n) => (n === 0 ? 1 : n))
    }
  }, [params, bookable])

  useEffect(() => {
    if (!date) return undefined
    let cancel = false
    setSlotsNote('')
    api.getAvailability(date).then((res) => {
      if (cancel) return
      setSlots(res.slots || [])
      if (res.closed) setSlotsNote(res.slots?.find((s) => s.reason)?.reason || 'That day is closed.')
    }).catch((e) => { if (!cancel) setSlotsNote(e.message || 'Could not load times.') })
    return () => { cancel = true }
  }, [date, done, tick])

  useEffect(() => {
    if (!isDemoMode()) return undefined
    const on = (e) => { if (e.key === DEMO_DB_KEY) setTick((n) => n + 1) }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])

  const pickDate = (iso) => { setDate(iso); setTime(''); setErr(''); setStep(2) }
  const field = (k) => (e) => setForm((f) => ({ ...f, [k]: k === 'message' ? e.target.value.slice(0, 300) : e.target.value }))

  const confirm = async () => {
    if (busy) return
    setBusy(true); setErr('')
    try {
      const res = await api.createBooking({ service, date, time, ...form })
      setDone(res.booking)
    } catch (e) {
      setErr(e.message || 'Could not save the booking.')
      // A slot clash (409) always returns to the Time step. A 422 about the
      // date/time (passed, closed, blocked) does too; field errors stay here.
      const clash = e.status === 409
        || (e.status === 422 && /time|date|slot|booked|closed|passed|blocked/i.test(e.message || ''))
      if (clash) { setStep(2); setTick((n) => n + 1) }
    } finally { setBusy(false) }
  }

  const again = () => {
    setDone(null); setStep(0); setService(''); setDate(''); setTime('')
    setForm({ name: '', email: '', phone: '', message: '' }); setErr('')
  }

  return (
    <Page>
      <PageHero compact orbit eyebrow="Consultation" title="Book a consultation." text="Choose a service, a day and a time. Your request is saved for the Marqetise team. This form does not send email by itself." />
      <section className="section pt0">
        <div className="container book-grid">
          <Reveal className="contact-form-card book-card">
            <div id="book-panel">
            {done ? (
              <div className="book-success" role="status">
                <span className="book-success-ico"><Icon name="CircleCheck" size={28} /></span>
                <h2>Request received</h2>
                <p>{isDemoMode() ? 'This booking is in the admin studio in this browser. Nothing was emailed.' : 'The Marqetise team can see this request in the admin studio. Nothing was emailed.'}</p>
                <dl className="book-summary">
                  <div><dt>Service</dt><dd>{done.serviceTitle}</dd></div>
                  <div><dt>When</dt><dd>{formatDay(done.date)} · {done.time}–{slotEnd(done.time, done.duration)} <small>Africa/Accra</small></dd></div>
                  <div><dt>Name</dt><dd>{done.name}</dd></div>
                  <div><dt>Email</dt><dd>{done.email}</dd></div>
                  <div><dt>Phone</dt><dd>{done.phone}</dd></div>
                  {done.message && <div><dt>Note</dt><dd>{done.message}</dd></div>}
                  <div><dt>Status</dt><dd className="book-status pending">Pending</dd></div>
                </dl>
                <div className="book-actions" id="book-actions">
                  <Btn onClick={again} icon="Calendar">Book another</Btn>
                  <Btn to="/" variant="ghost" icon="ArrowLeft">Back home</Btn>
                </div>
              </div>
            ) : (
              <>
                <ol className="book-steps" aria-label="Booking steps">
                  {STEPS.map((s, i) => (
                    <li key={s.id} className={i === step ? 'on' : i < step ? 'done' : ''}>
                      <button type="button" disabled={i > step} onClick={() => i < step && setStep(i)} aria-current={i === step ? 'step' : undefined}>
                        <Icon name={i < step ? 'Check' : s.icon} size={15} /><span>{s.label}</span>
                      </button>
                    </li>
                  ))}
                </ol>
                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                    {step === 0 && (
                      <div>
                        <h2>Which service?</h2>
                        <p className="book-lead">Pick the area you want to talk through. The list comes from the services on the site.</p>
                        <div className="book-services">
                          {bookable.map((s) => (
                            <button type="button" key={s.slug} className={`book-svc ${service === s.slug ? 'on' : ''}`} aria-pressed={service === s.slug} onClick={() => { setService(s.slug); setErr(''); setStep(1) }}>
                              <span className="svc-ico"><Icon name={s.icon} size={20} /></span>
                              <b>{s.title}</b>
                              <small>{s.blurb}</small>
                            </button>
                          ))}
                        </div>
                        {!bookable.length && <p className="form-note">No services are open for booking yet.</p>}
                      </div>
                    )}
                    {step === 1 && (
                      <div>
                        <h2>Pick a day</h2>
                        <p className="book-lead">Past dates, closed days and blocked dates cannot be selected. {settings ? openDaysLabel(settings) : 'Loading the calendar…'} · Africa/Accra.</p>
                        {settings && <Calendar month={month} selected={date} settings={settings} onMonth={setMonth} onSelect={pickDate} />}
                      </div>
                    )}
                    {step === 2 && (
                      <div>
                        <h2>Pick a time</h2>
                        <p className="book-when">{date ? formatDay(date) : 'Choose a date first.'}</p>
                        <p className="book-lead">Times are {settings?.slotMinutes || 30} minutes, Africa/Accra. Taken slots stay disabled.</p>
                        <div className="book-times" role="group" aria-label="Available times">
                          {slots.map((s) => (
                            <button type="button" key={s.time} className={`sel-chip ${time === s.time ? 'on' : ''}`} disabled={!s.available} aria-pressed={time === s.time} title={s.reason || ''} onClick={() => { setTime(s.time); setErr(''); setStep(3) }}>
                              {s.time}{!s.available && <em>{s.reason === 'That time is already booked.' ? 'Taken' : 'Closed'}</em>}
                            </button>
                          ))}
                        </div>
                        {slotsNote && <p className="form-note" role="status">{slotsNote}</p>}
                      </div>
                    )}
                    {step === 3 && (
                      <form className="form" onSubmit={(e) => { e.preventDefault(); setStep(4) }}>
                        <h2>Your details</h2>
                        <div className="form-2">
                          <label><span>Full name</span><input name="name" required value={form.name} onChange={field('name')} autoComplete="name" placeholder="Your name" /></label>
                          <label><span>Email</span><input name="email" required type="email" value={form.email} onChange={field('email')} autoComplete="email" placeholder="you@company.com" /></label>
                        </div>
                        <label><span>Phone / WhatsApp</span><input name="phone" required type="tel" value={form.phone} onChange={field('phone')} autoComplete="tel" placeholder="+233 …" /></label>
                        <label>
                          <span>Message <em className="book-count">{form.message.length}/300</em></span>
                          <textarea name="message" rows="4" maxLength={300} value={form.message} onChange={field('message')} placeholder="What would you like to cover? (optional)" />
                        </label>
                        <div className="book-actions"><Btn type="submit" icon="ArrowRight">Review</Btn></div>
                      </form>
                    )}
                    {step === 4 && (
                      <div>
                        <h2>Confirm</h2>
                        <p className="book-lead">Check the details, then send the request. It is saved as pending until the team updates it.</p>
                        <dl className="book-summary">
                          <div><dt>Service</dt><dd>{chosen?.title}</dd></div>
                          <div><dt>When</dt><dd>{formatDay(date)} · {time}–{slotEnd(time, settings?.slotMinutes)} <small>Africa/Accra</small></dd></div>
                          <div><dt>Name</dt><dd>{form.name}</dd></div>
                          <div><dt>Email</dt><dd>{form.email}</dd></div>
                          <div><dt>Phone</dt><dd>{form.phone}</dd></div>
                          {form.message && <div><dt>Note</dt><dd>{form.message}</dd></div>}
                        </dl>
                        {err && <p className="form-note book-err" role="alert">{err}</p>}
                        <div className="book-actions">
                          <Btn onClick={confirm} icon="Send">{busy ? 'Saving…' : 'Confirm booking'}</Btn>
                          <Btn variant="ghost" icon="ArrowLeft" onClick={() => setStep(3)}>Edit details</Btn>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
                {step < 4 && step > 0 && <div className="book-back"><button type="button" onClick={() => setStep(step - 1)}><Icon name="ArrowLeft" size={16} /> Back</button></div>}
                {err && step !== 4 && <p className="form-note book-err" role="alert">{err}</p>}
              </>
            )}
            </div>
          </Reveal>
          <aside className="book-side">
            <Reveal className="contact-item">
              <span className="step-ico"><Icon name="Calendar" size={20} /></span>
              <div><small>Booking calendar</small><b>{settings ? openDaysLabel(settings) : '…'}</b><p>Times use Africa/Accra. The team sets working days, hours and blocked dates in the admin.</p></div>
            </Reveal>
            <Reveal delay={0.08} className="contact-item">
              <span className="step-ico"><Icon name="Clock3" size={20} /></span>
              <div><small>Slot length</small><b>{settings?.slotMinutes || 30} minutes</b><p>A slot that is already requested cannot be booked again.</p></div>
            </Reveal>
            <Reveal delay={0.16} className="contact-item">
              <span className="step-ico"><Icon name="Mail" size={20} /></span>
              <div><small>General questions</small><p>The contact form is still there for anything that is not a scheduled consultation.</p><Link to="/contact" className="book-inline">Go to contact</Link></div>
            </Reveal>
          </aside>
        </div>
      </section>
    </Page>
  )
}
