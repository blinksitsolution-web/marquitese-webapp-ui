import { useEffect, useMemo, useState } from 'react'
import { useAdmin } from '../state.jsx'
import { isDemoMode } from '../../api/mode.js'
import { Ic, Btn, Badge, Demo, PageHead, Card, Empty } from '../ui.jsx'
import { accraToday, dayClosed, monthMatrix, shiftMonth } from '../../booking/schedule.js'

const STATUSES = ['pending', 'confirmed', 'cancelled', 'completed']
const TONE = { pending: 'orange', confirmed: 'blue', cancelled: 'gray', completed: 'green' }
const DAYS = [{ n: 1, t: 'Mon' }, { n: 2, t: 'Tue' }, { n: 3, t: 'Wed' }, { n: 4, t: 'Thu' }, { n: 5, t: 'Fri' }, { n: 6, t: 'Sat' }, { n: 0, t: 'Sun' }]

function times(from = 6, to = 21) {
  const out = []
  for (let h = from; h <= to; h++) for (const m of [0, 30]) {
    if (h === to && m > 0) break
    out.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
  }
  return out
}

function pretty(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

function BlockCalendar({ settings, onToggle }) {
  const [month, setMonth] = useState(() => accraToday().slice(0, 7))
  const cells = monthMatrix(month)
  const today = accraToday()
  const [y, m] = month.split('-').map(Number)
  const label = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  return (
    <div className="bk-admin-cal">
      <div className="bk-admin-cal-h">
        <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}><Ic n="ChevronLeft" size={16} /></button>
        <b>{label}</b>
        <button type="button" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}><Ic n="ChevronRight" size={16} /></button>
      </div>
      <div className="bk-admin-grid">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d}>{d}</span>)}
        {cells.map((iso, i) => {
          if (!iso) return <i key={'e' + i} />
          const blocked = settings.blockedDates.includes(iso)
          const shut = dayClosed(iso, { ...settings, blockedDates: [] }) || iso < today
          return <button type="button" key={iso} disabled={iso < today} className={`${blocked ? 'block' : ''} ${shut && !blocked ? 'shut' : ''}`} onClick={() => onToggle(iso)}>{Number(iso.slice(-2))}</button>
        })}
      </div>
      <p className="a-hint">Click a date to block or unblock it. Grey days are outside the working week. Save to apply.</p>
    </div>
  )
}

export default function Bookings() {
  const { bookings, setBookingStatus, bookingSettings, saveBookingSettings, draft, session, toast } = useAdmin()
  const services = draft.services || []
  const canEdit = !session?.perms || session.perms.includes('settings')
  const [status, setStatus] = useState('all')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(bookingSettings)
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (bookingSettings) setForm(bookingSettings) }, [bookingSettings])

  const list = useMemo(() => bookings.filter((b) => {
    if (status !== 'all' && b.status !== status) return false
    const hay = `${b.name} ${b.email} ${b.serviceTitle} ${b.date}`.toLowerCase()
    return hay.includes(q.toLowerCase())
  }), [bookings, status, q])
  const pending = bookings.filter((b) => b.status === 'pending').length

  const change = async (id, next) => {
    try {
      await setBookingStatus(id, next)
      toast(next === 'cancelled' ? 'Booking cancelled — that time is free again.' : `Marked ${next}.`)
    } catch (e) { toast(e.message || 'Could not update the booking', 'err') }
  }

  const patch = (partial) => setForm((f) => ({ ...f, ...partial }))
  const toggleDay = (n) => {
    const has = form.workingDays.includes(n)
    const next = has ? form.workingDays.filter((d) => d !== n) : [...form.workingDays, n]
    if (!next.length) { toast('Keep at least one working day.', 'err'); return }
    patch({ workingDays: next.sort((a, b) => a - b) })
  }
  const toggleService = (slug) => {
    const allOn = !form.serviceSlugs.length
    const current = allOn ? services.map((s) => s.slug) : [...form.serviceSlugs]
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]
    if (!next.length) { toast('Keep at least one service bookable.', 'err'); return }
    const every = services.every((s) => next.includes(s.slug))
    patch({ serviceSlugs: every ? [] : next })
  }
  const toggleBlock = (iso) => {
    const has = form.blockedDates.includes(iso)
    patch({ blockedDates: has ? form.blockedDates.filter((d) => d !== iso) : [...form.blockedDates, iso].sort() })
  }
  const save = async () => {
    if (!canEdit || saving) return
    setSaving(true)
    try { await saveBookingSettings(form) }
    catch (e) { toast(e.message || 'Could not save the calendar', 'err') }
    finally { setSaving(false) }
  }

  return (
    <div>
      <PageHead eyebrow="Engage" title="Bookings" sub={isDemoMode() ? 'Consultation requests made in this browser, plus two sample appointments. Cancelling a booking frees the slot.' : 'Consultation requests from the public booking page.'}>
        <Demo />
        <Badge tone={pending ? 'orange' : 'green'} dot>{pending} pending</Badge>
      </PageHead>

      <Card pad={false} className="bk-list">
        <div className="bk-filters">
          <span className="a-search"><Ic n="Search" size={15} /><input placeholder="Search name, email, service…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search bookings" /></span>
          <span className="a-select sm"><select value={status} aria-label="Status" onChange={(e) => setStatus(e.target.value)}>{['all', ...STATUSES].map((s) => <option key={s} value={s}>{s === 'all' ? 'All statuses' : s}</option>)}</select><Ic n="ChevronDown" size={14} /></span>
        </div>
        {list.length ? (
          <ul className="bk-rows">
            {list.map((b) => (
              <li key={b.id}>
                <div>
                  <b>{b.name}</b>
                  <small>{b.email} · {b.phone}</small>
                  <p>{b.serviceTitle}</p>
                  {b.message && <p className="a-muted">{b.message}</p>}
                </div>
                <div className="bk-when">
                  <Ic n="CalendarDays" size={15} />
                  <span>{pretty(b.date)}<small>{b.time} · {b.duration} min · Africa/Accra</small></span>
                </div>
                <div className="bk-status">
                  <Badge tone={TONE[b.status] || 'gray'} dot>{b.status}</Badge>
                  {b.demo && <Badge>Sample</Badge>}
                  <span className="a-select sm">
                    <select aria-label={`Status for ${b.name}`} value={b.status} onChange={(e) => change(b.id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <Ic n="ChevronDown" size={14} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : <Empty icon="Calendar" title="No bookings" text="Requests from the booking page will show up here." />}
      </Card>

      {form && (
        <Card title="Booking calendar" icon="CalendarDays" className="mt" action={canEdit ? <Btn icon="Check" onClick={save}>{saving ? 'Saving…' : 'Save calendar'}</Btn> : <Badge>View only</Badge>}>
          <p className="a-hint mb">These settings apply to the public booking page immediately. They are the calendar defaults, not the contact-page hours placeholder.</p>
          <div className="bk-set">
            <fieldset disabled={!canEdit}>
              <legend>Services open for booking</legend>
              <div className="bk-checks">
                {services.map((s) => {
                  const on = !form.serviceSlugs.length || form.serviceSlugs.includes(s.slug)
                  return <label key={s.slug}><input type="checkbox" checked={on} onChange={() => toggleService(s.slug)} />{s.title}</label>
                })}
              </div>
              {!form.serviceSlugs.length && <p className="a-hint">All services are bookable. Untick any you want to hide.</p>}
            </fieldset>
            <fieldset disabled={!canEdit}>
              <legend>Working days</legend>
              <div className="bk-days">
                {DAYS.map((d) => <button type="button" key={d.n} className={form.workingDays.includes(d.n) ? 'on' : ''} aria-pressed={form.workingDays.includes(d.n)} onClick={() => toggleDay(d.n)}>{d.t}</button>)}
              </div>
            </fieldset>
            <div className="bk-hours">
              <label>Opens<span className="a-select"><select aria-label="Opening time" disabled={!canEdit} value={form.dayStart} onChange={(e) => patch({ dayStart: e.target.value })}>{times().filter((t) => t < form.dayEnd).map((t) => <option key={t}>{t}</option>)}</select><Ic n="ChevronDown" size={14} /></span></label>
              <label>Closes<span className="a-select"><select aria-label="Closing time" disabled={!canEdit} value={form.dayEnd} onChange={(e) => patch({ dayEnd: e.target.value })}>{times().filter((t) => t > form.dayStart).map((t) => <option key={t}>{t}</option>)}</select><Ic n="ChevronDown" size={14} /></span></label>
              <label>Slot length<span className="bk-days">{[30, 60].map((n) => <button type="button" key={n} disabled={!canEdit} className={form.slotMinutes === n ? 'on' : ''} aria-pressed={form.slotMinutes === n} onClick={() => patch({ slotMinutes: n })}>{n} min</button>)}</span></label>
            </div>
            <fieldset disabled={!canEdit}>
              <legend>Blocked dates</legend>
              <BlockCalendar settings={form} onToggle={toggleBlock} />
              <div className="bk-blocks">
                {form.blockedDates.length ? form.blockedDates.map((d) => <button type="button" key={d} onClick={() => toggleBlock(d)}>{pretty(d)} <Ic n="X" size={12} /></button>) : <span className="a-muted">None blocked.</span>}
              </div>
            </fieldset>
          </div>
        </Card>
      )}
    </div>
  )
}
