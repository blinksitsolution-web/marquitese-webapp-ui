import { useMemo, useState } from 'react'
import { Link, useParams, useNavigate, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin, getIn, countDiff } from '../state.jsx'
import { getPages, countPh } from '../schema.js'
import { Ic, Badge, FieldBy, Tabs, ease } from '../ui.jsx'
import Preview from '../Preview.jsx'

function Section({ s, page, open, onToggle }) {
  const { draft, published, update } = useAdmin()
  const val = getIn(draft, s.path) || {}
  const changed = countDiff(val, getIn(published, s.path))
  const ph = countPh(val)
  const hidden = s.hideable && val.hidden
  const label = `${page.name} · ${s.label}`
  return (
    <div className={`sec ${open ? 'open' : ''} ${hidden ? 'is-hidden' : ''}`}>
      <div className="sec-h">
        <button className="sec-t" onClick={onToggle} aria-expanded={open}>
          <span className="sec-ic"><Ic n={s.icon} size={16} /></span>
          <span className="sec-name"><b>{s.label}</b><small>{s.fields.length} field{s.fields.length > 1 ? 's' : ''}{ph ? ` · ${ph} placeholder${ph > 1 ? 's' : ''}` : ''}</small></span>
          {changed > 0 && <span className="sec-dot" title="Unpublished changes" />}
        </button>
        {s.hideable && <button className="a-ic sm" title={hidden ? 'Show section' : 'Hide section'} onClick={() => update([...s.path, 'hidden'], !hidden, `${label} ${hidden ? 'shown' : 'hidden'}`)}><Ic n={hidden ? 'EyeOff' : 'Eye'} size={15} /></button>}
        <button className={`a-chev ${open ? 'on' : ''}`} onClick={onToggle} aria-label="Toggle section"><Ic n="ChevronDown" size={17} /></button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="sec-b" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }}>
            <div className="sec-in">
              {s.fields.map((f) => {
                const path = f.abs || [...s.path, f.k]
                return <FieldBy key={f.k} f={f} value={getIn(draft, path)} onChange={(v) => update(path, v, label)} />
              })}
              {s.more && <Link to={s.more.to} className="sec-more"><Ic n="ArrowUpRight" size={15} />{s.more.label}</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function PageEditor() {
  const { id } = useParams(); const nav = useNavigate()
  const { draft, published } = useAdmin()
  const pages = useMemo(() => getPages(draft), [draft])
  const page = pages.find((p) => p.id === id)
  const [open, setOpen] = useState(0)
  const [focus, setFocus] = useState(null)
  const [tab, setTab] = useState('edit')
  if (!page) return <Navigate to="/admin/pages" replace />
  const changed = page.sections.reduce((n, s) => n + countDiff(getIn(draft, s.path), getIn(published, s.path)), 0)
  const toggle = (i) => { const next = open === i ? null : i; setOpen(next); if (next !== null) setFocus({ id: page.sections[i].id, k: Date.now() }) }
  return (
    <div className="pe">
      <div className="pe-head">
        <Link to="/admin/pages" className="a-ic" title="All pages"><Ic n="ChevronLeft" size={18} /></Link>
        <span className="a-pg-ic lg"><Ic n={page.icon} size={18} /></span>
        <div className="pe-title">
          <h1>{page.name}</h1>
          <small><Ic n="Globe" size={12} />marqetise.com/#{page.route}</small>
        </div>
        {changed ? <Badge tone="orange" dot>{changed} unpublished</Badge> : <Badge tone="green" dot>Live</Badge>}
        <span className="a-select pe-switch"><select value={id} onChange={(e) => nav('/admin/pages/' + e.target.value)} aria-label="Switch page">{pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><Ic n="ChevronDown" size={16} /></span>
      </div>
      <div className="pe-tabs"><Tabs id="pet" value={tab} onChange={setTab} tabs={[{ k: 'edit', label: 'Edit', icon: 'SquarePen' }, { k: 'preview', label: 'Preview', icon: 'MonitorPlay' }]} /></div>
      <div className={`pe-body show-${tab}`}>
        <div className="pe-edit">
          <p className="pe-hint"><Ic n="MousePointerClick" size={14} />Open a section to jump the preview to it. Changes save automatically as a draft.</p>
          {page.sections.map((s, i) => <Section key={page.id + i} s={s} page={page} open={open === i} onToggle={() => toggle(i)} />)}
        </div>
        <div className="pe-preview"><Preview route={page.route} focus={focus} /></div>
      </div>
    </div>
  )
}
