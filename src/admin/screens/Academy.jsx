import { useState } from 'react'
import { Link, useParams, Navigate, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { Ic, Btn, Badge, PageHead, Card, Tabs, SortList, TextField, AreaField, ImageField, SelectField, Empty, ease } from '../ui.jsx'
import Preview from '../Preview.jsx'
import { img } from '../../content/store.js'

const slugify = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 48)
const fmt = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date TBC')

export default function Academy() {
  const { draft, update } = useAdmin(); const nav = useNavigate()
  const add = () => {
    const title = 'New course'; const slug = 'new-course-' + (draft.courses.length + 1)
    update(['courses'], [...draft.courses, { slug, code: 'NEW', title, price: 'GHS 0', purpose: '', delivery: 'Online', duration: '4 Weeks', img: '/img/course-dm.webp', unitLabel: 'Week', modules: [{ title: 'Week one', items: ['First topic'] }], cohorts: [] }], 'Academy · added a course')
    nav('/admin/academy/' + slug)
  }
  return (
    <div>
      <PageHead eyebrow="Content" title="Academy & courses" sub="Courses appear as boarding-pass tickets on Home and the Academy page, and each gets its own page.">
        <Link className="a-btn a-btn-ghost" to="/admin/pages/academy"><Ic n="FileText" size={16} /><span>Edit Academy page</span></Link>
        <Btn variant="primary" icon="Plus" onClick={add}>Add course</Btn>
      </PageHead>
      <div className="course-grid">
        {draft.courses.map((c, i) => {
          const topics = c.modules.reduce((n, m) => n + m.items.length, 0)
          const next = (c.cohorts || []).find((x) => x.status !== 'Closed')
          return (
            <motion.div key={c.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.5, ease }}>
              <Link to={'/admin/academy/' + c.slug} className="a-card nopad course-card">
                <div className="cc-img"><img src={img(c.img)} alt="" /><span className="cc-code">{c.code}</span></div>
                <div className="cc-body">
                  <h3>{c.title}</h3>
                  <p>{c.purpose}</p>
                  <div className="cc-facts">
                    <span><Ic n="Wallet" size={14} />{c.price}</span><span><Ic n="Clock3" size={14} />{c.duration}</span><span><Ic n="MonitorPlay" size={14} />{c.delivery}</span>
                  </div>
                  <div className="cc-foot">
                    <span><b>{c.modules.length}</b> {c.unitLabel.toLowerCase()}s · <b>{topics}</b> topics</span>
                    {next ? <Badge tone={next.start ? 'green' : 'orange'} dot>{next.start ? `Next: ${fmt(next.start)}` : 'Cohort dates TBC'}</Badge> : <Badge>No cohorts</Badge>}
                  </div>
                </div>
              </Link>
            </motion.div>
          )
        })}
        <button className="course-add" onClick={add}><Ic n="Plus" size={22} /><b>Add a course</b><small>Creates its own course page</small></button>
      </div>
    </div>
  )
}

function Week({ m, i, label, handle, remove, onChange, open, toggle }) {
  return (
    <div className={`wk ${open ? 'open' : ''}`}>
      <div className="wk-h">
        {handle}
        <span className="wk-n">{label} {i + 1}</span>
        <input className="a-input flat wk-t" value={m.title} onChange={(e) => onChange({ ...m, title: e.target.value })} aria-label={`${label} ${i + 1} title`} />
        <span className="wk-c">{m.items.length} topics</span>
        <button className="a-x" onClick={remove} title={`Remove ${label.toLowerCase()}`}><Ic n="Trash2" size={15} /></button>
        <button className={`a-chev ${open ? 'on' : ''}`} onClick={toggle} aria-label="Show topics"><Ic n="ChevronDown" size={16} /></button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="wk-b">
            <div className="wk-in">
              <SortList items={m.items} onChange={(items) => onChange({ ...m, items })} itemClass="a-sort-item wk-topic" render={(t, j, h, rm) => (
                <div className="a-row">
                  {h}<span className={`wk-ti ${t.startsWith('Practical') ? 'prac' : ''}`}><Ic n={t.startsWith('Practical') ? 'Wrench' : 'Check'} size={13} /></span>
                  <input className="a-input flat" value={t} onChange={(e) => { const n = [...m.items]; n[j] = e.target.value; onChange({ ...m, items: n }) }} />
                  <button className="a-x" onClick={rm} title="Remove topic"><Ic n="X" size={14} /></button>
                </div>
              )} />
              <button className="a-add" onClick={() => onChange({ ...m, items: [...m.items, 'New topic'] })}><Ic n="Plus" size={15} />Add topic</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function CourseEditor() {
  const { slug } = useParams(); const nav = useNavigate()
  const { draft, update } = useAdmin()
  const idx = draft.courses.findIndex((c) => c.slug === slug)
  const [tab, setTab] = useState('curriculum')
  const [open, setOpen] = useState(0)
  const [focus, setFocus] = useState({ id: 'curriculum', k: 0 })
  if (idx < 0) return <Navigate to="/admin/academy" replace />
  const c = draft.courses[idx]
  const label = `${c.title} · `
  const set = (k, v, what) => update(['courses', idx, k], v, label + (what || k))
  const topics = c.modules.reduce((n, m) => n + m.items.length, 0)
  const tabs = [{ k: 'overview', label: 'Overview', icon: 'Info' }, { k: 'curriculum', label: 'Curriculum', icon: 'ListOrdered', count: c.modules.length }, { k: 'cohorts', label: 'Cohorts', icon: 'CalendarDays', count: (c.cohorts || []).length }]
  const go = (t) => { setTab(t); setFocus({ id: t === 'overview' ? 'hero' : 'curriculum', k: Date.now() }) }
  return (
    <div className="pe">
      <div className="pe-head">
        <Link to="/admin/academy" className="a-ic" title="All courses"><Ic n="ChevronLeft" size={18} /></Link>
        <img src={img(c.img)} alt="" className="ce-thumb" />
        <div className="pe-title"><h1>{c.title}</h1><small><Ic n="Ticket" size={12} />{c.code} · {c.price} · {c.duration} · {c.modules.length} {c.unitLabel.toLowerCase()}s · {topics} topics</small></div>
        <Tabs id="cet" value={tab} onChange={go} tabs={tabs} />
      </div>
      <div className="pe-body show-edit">
        <div className="pe-edit">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
              {tab === 'overview' && (
                <Card>
                  <div className="form-grid">
                    <TextField label="Course title" big value={c.title} onChange={(v) => set('title', v, 'title')} />
                    <AreaField label="Purpose" value={c.purpose} onChange={(v) => set('purpose', v, 'purpose')} />
                    <div className="form-3">
                      <TextField label="Price" value={c.price} onChange={(v) => set('price', v, 'price')} />
                      <TextField label="Duration" value={c.duration} onChange={(v) => set('duration', v, 'duration')} />
                      <SelectField label="Mode" value={c.delivery} onChange={(v) => set('delivery', v, 'mode')} options={[...new Set(['In-person & Online', 'Hybrid', 'Online', 'In-person', c.delivery])]} />
                    </div>
                    <div className="form-3">
                      <TextField label="Ticket code" value={c.code} onChange={(v) => set('code', v.toUpperCase().slice(0, 4), 'code')} />
                      <SelectField label="Curriculum unit" value={c.unitLabel} onChange={(v) => set('unitLabel', v, 'unit label')} options={['Week', 'Part', 'Module', 'Day']} />
                      <TextField label="URL slug" value={c.slug} onChange={(v) => { const s = slugify(v); set('slug', s, 'slug'); nav('/admin/academy/' + s, { replace: true }) }} />
                    </div>
                    <ImageField label="Course image" value={c.img} onChange={(v) => set('img', v, 'image')} />
                  </div>
                </Card>
              )}
              {tab === 'curriculum' && (
                <Card title={`${c.modules.length} ${c.unitLabel.toLowerCase()}s · ${topics} topics`} icon="ListOrdered" action={<span className="a-muted sm"><Ic n="GripVertical" size={14} />Drag to reorder</span>}>
                  <SortList items={c.modules} onChange={(n) => set('modules', n, 'curriculum order')} itemClass="a-sort-item wk-item" render={(m, i, handle, remove) => (
                    <Week m={m} i={i} label={c.unitLabel} handle={handle} remove={remove} open={open === i} toggle={() => setOpen(open === i ? null : i)}
                      onChange={(nm) => { const n = [...c.modules]; n[i] = nm; set('modules', n, 'curriculum') }} />
                  )} />
                  <button className="a-add" onClick={() => { set('modules', [...c.modules, { title: `New ${c.unitLabel.toLowerCase()}`, items: [] }], 'curriculum'); setOpen(c.modules.length) }}><Ic n="Plus" size={15} />Add {c.unitLabel.toLowerCase()}</button>
                </Card>
              )}
              {tab === 'cohorts' && (
                <Card title="Cohorts & dates" icon="CalendarDays" action={<Btn size="sm" icon="Plus" onClick={() => set('cohorts', [...(c.cohorts || []), { id: c.code + '-' + Date.now(), name: `Cohort ${(c.cohorts || []).length + 1}`, start: '', end: '', mode: c.delivery, seats: '', status: 'Planning' }], 'cohorts')}>Add cohort</Btn>}>
                  <p className="a-hint mb">The first cohort with a start date (and not closed) shows as “Next cohort” on the course page. Until then, the page shows a labelled placeholder.</p>
                  {(c.cohorts || []).length ? (
                    <SortList items={c.cohorts} onChange={(n) => set('cohorts', n, 'cohorts')} itemClass="a-sort-item coh" render={(k, i, handle, remove) => {
                      const ch = (f, v) => { const n = [...c.cohorts]; n[i] = { ...k, [f]: v }; set('cohorts', n, 'cohort dates') }
                      return (
                        <div className="coh-in">
                          <div className="coh-h">{handle}<input className="a-input flat coh-name" value={k.name} onChange={(e) => ch('name', e.target.value)} />
                            <Badge tone={{ Open: 'green', Full: 'orange', Closed: 'gray', Planning: 'blue' }[k.status]} dot>{k.status}</Badge>
                            <button className="a-x" onClick={remove} title="Remove cohort"><Ic n="Trash2" size={15} /></button></div>
                          <div className="form-3">
                            <TextField type="date" label="Start date" value={k.start} onChange={(v) => ch('start', v)} />
                            <TextField type="date" label="End date" value={k.end} onChange={(v) => ch('end', v)} />
                            <SelectField label="Status" value={k.status} onChange={(v) => ch('status', v)} options={['Planning', 'Open', 'Full', 'Closed']} />
                          </div>
                          <div className="form-2">
                            <SelectField label="Mode" value={k.mode} onChange={(v) => ch('mode', v)} options={[...new Set(['In-person & Online', 'Hybrid', 'Online', 'In-person', k.mode])]} />
                            <TextField label="Seats" value={k.seats} placeholder="e.g. 20" onChange={(v) => ch('seats', v)} />
                          </div>
                        </div>
                      )
                    }} />
                  ) : <Empty icon="CalendarDays" title="No cohorts scheduled" text="Add a cohort to show dates on the course page." />}
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="pe-preview"><Preview route={'/academy/' + c.slug} focus={focus} /></div>
      </div>
    </div>
  )
}
