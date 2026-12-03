import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, Reorder, useDragControls } from 'framer-motion'
import { AICONS } from './icons.js'
import { ICONS } from '../components/icons.js'
import { img } from '../content/store.js'
import { useAdmin, uid } from './state.jsx'
import { api } from '../api/client.js'
import { isDemoMode } from '../api/mode.js'
import { ROUTES } from './schema.js'

export const ease = [0.22, 1, 0.36, 1]
export function Ic({ n, size = 18, ...p }) {
  const C = AICONS[n] || ICONS[n] || AICONS.Sparkles
  return <C size={size} strokeWidth={1.8} aria-hidden="true" {...p} />
}

export function Btn({ children, icon, variant = 'default', size, className = '', ...p }) {
  return (
    <button className={`a-btn a-btn-${variant} ${size ? 'a-btn-' + size : ''} ${className}`} {...p}>
      {icon && <Ic n={icon} size={size === 'sm' ? 15 : 17} />}{children && <span>{children}</span>}
    </button>
  )
}
export const Badge = ({ children, tone = 'gray', dot }) => <span className={`a-badge a-badge-${tone}`}>{dot && <i />}{children}</span>
export const Demo = () => <span className="a-badge a-badge-demo" title="Sample data for the demo — not real submissions or users"><Ic n="Sparkles" size={12} />Demo data</span>

export function PageHead({ title, sub, children, eyebrow }) {
  return (
    <motion.div className="a-head" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
      <div>
        {eyebrow && <p className="a-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className="a-sub">{sub}</p>}
      </div>
      {children && <div className="a-head-actions">{children}</div>}
    </motion.div>
  )
}

export function Card({ children, className = '', title, icon, action, pad = true, ...p }) {
  return (
    <section className={`a-card ${pad ? '' : 'nopad'} ${className}`} {...p}>
      {title && <header className="a-card-h"><h3>{icon && <Ic n={icon} size={17} />}{title}</h3>{action}</header>}
      {children}
    </section>
  )
}

export function Tabs({ tabs, value, onChange, id = 'tabs' }) {
  return (
    <div className="a-tabs" role="tablist">
      {tabs.map((t) => {
        const k = t.k ?? t; const on = k === value
        return (
          <button key={k} role="tab" aria-selected={on} className={on ? 'on' : ''} onClick={() => onChange(k)}>
            {on && <motion.span layoutId={'tab-' + id} className="a-tab-bg" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            {t.icon && <Ic n={t.icon} size={15} />}<span>{t.label ?? t}</span>{t.count != null && <em>{t.count}</em>}
          </button>
        )
      })}
    </div>
  )
}

// ---------- form fields ----------
function Label({ label, hint, children, count }) {
  return (
    <label className="a-field">
      <span className="a-label">{label}{count != null && <em>{count}</em>}</span>
      {children}
      {hint && <span className="a-hint">{hint}</span>}
    </label>
  )
}
export function TextField({ label, hint, value, onChange, big, placeholder, type = 'text', ...p }) {
  const ph = /to be provided/i.test(value || '')
  return (
    <Label label={label} hint={hint}>
      <input className={`a-input ${big ? 'big' : ''} ${ph ? 'is-ph' : ''}`} type={type} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)} {...p} />
    </Label>
  )
}
export function AreaField({ label, hint, value, onChange, rows = 3, placeholder }) {
  const ref = useRef(null)
  useLayoutEffect(() => { const el = ref.current; if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px' } }, [value])
  const ph = /to be provided/i.test(value || '')
  return (
    <Label label={label} hint={hint} count={(value || '').length + ' chars'}>
      <textarea ref={ref} className={`a-input ${ph ? 'is-ph' : ''}`} rows={rows} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Label>
  )
}
export function SelectField({ label, value, onChange, options, hint }) {
  return (
    <Label label={label} hint={hint}>
      <span className="a-select"><select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o.v ?? o} value={o.v ?? o}>{o.t ?? o}</option>)}</select><Ic n="ChevronDown" size={16} /></span>
    </Label>
  )
}
export function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={!!on} className={`a-toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <span className="a-toggle-k"><motion.i layout transition={{ type: 'spring', stiffness: 600, damping: 35 }} /></span>{label && <span>{label}</span>}
    </button>
  )
}
export function LinkField({ label, value = {}, onChange }) {
  const routes = [...ROUTES]
  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      <div className="a-link">
        <input className="a-input" value={value.label ?? ''} placeholder="Button label" onChange={(e) => onChange({ ...value, label: e.target.value })} />
        <span className="a-select"><Ic n="Link2" size={15} className="a-select-pre" /><select value={value.to ?? '/'} onChange={(e) => onChange({ ...value, to: e.target.value })}>{routes.map((r) => <option key={r.to} value={r.to}>{r.label} · {r.to}</option>)}</select><Ic n="ChevronDown" size={16} /></span>
      </div>
    </div>
  )
}

export function IconField({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="a-field a-iconfield">
      <span className="a-label">{label}</span>
      <button type="button" className="a-input a-icon-btn" onClick={() => setOpen(!open)}><span className="a-icon-sw"><Ic n={value} size={17} /></span>{value}<Ic n="ChevronDown" size={15} /></button>
      <AnimatePresence>
        {open && (
          <motion.div className="a-pop a-icon-grid" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {Object.keys(ICONS).filter((k) => !['Circle', 'X', 'Menu', 'ArrowDown', 'ArrowLeft', 'Plus'].includes(k)).map((k) => (
              <button type="button" key={k} title={k} className={k === value ? 'on' : ''} onClick={() => { onChange(k); setOpen(false) }}><Ic n={k} size={18} /></button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------- images ----------
export async function fileToMedia(file) {
  const bmp = await createImageBitmap(file)
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  const src = c.toDataURL('image/webp', 0.82)
  const item = { id: 'up-' + uid(), src, name: file.name.replace(/\.\w+$/, '') + '.webp', alt: '', w: c.width, h: c.height, kb: Math.round((src.length * 0.75) / 1024), kind: 'Upload', generated: false, uploaded: new Date().toISOString() }
  if (isDemoMode()) return item
  const blob = await (await fetch(src)).blob()
  const saved = await api.uploadMedia(blob, item.name)
  return { ...item, id: saved.id, src: saved.src, w: saved.w || item.w, h: saved.h || item.h, kb: saved.kb || item.kb }
}

export function MediaPicker({ open, onClose, onPick, current }) {
  const { draft, update } = useAdmin()
  const [q, setQ] = useState('')
  const list = draft.media.filter((m) => (m.name + m.alt).toLowerCase().includes(q.toLowerCase()))
  const upload = async (files) => {
    const items = []
    for (const f of files) if (f.type.startsWith('image/')) items.push(await fileToMedia(f))
    if (items.length) { update(['media'], [...items, ...draft.media], `Media · uploaded ${items.length} file${items.length > 1 ? 's' : ''}`); onPick(items[0].src) }
  }
  return (
    <Modal open={open} onClose={onClose} title="Choose an image" wide>
      <div className="a-picker-bar">
        <span className="a-search"><Ic n="Search" size={16} /><input placeholder="Search media…" value={q} onChange={(e) => setQ(e.target.value)} /></span>
        <label className="a-btn a-btn-primary"><Ic n="Upload" size={17} /><span>Upload</span><input type="file" accept="image/*" multiple hidden onChange={(e) => upload([...e.target.files])} /></label>
      </div>
      <div className="a-picker-grid">
        {list.map((m) => (
          <button key={m.id} className={`a-pick ${m.src === current ? 'on' : ''}`} onClick={() => onPick(m.src)}>
            <span className={`a-pick-img ${m.kind === 'Logo' ? 'logo' : ''}`}><img src={img(m.src)} alt={m.alt} /></span>
            <span className="a-pick-name">{m.name}</span>
            {m.src === current && <span className="a-pick-check"><Ic n="Check" size={14} /></span>}
          </button>
        ))}
      </div>
    </Modal>
  )
}

export function ImageField({ label, value, onChange }) {
  const [open, setOpen] = useState(false)
  const { draft } = useAdmin()
  const m = draft.media.find((x) => x.src === value)
  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      <div className="a-imgfield">
        <button type="button" className="a-imgfield-thumb" onClick={() => setOpen(true)}>{value ? <img src={img(value)} alt="" /> : <Ic n="ImagePlus" size={22} />}</button>
        <div className="a-imgfield-meta">
          <b>{m?.name || (value ? 'Custom image' : 'No image')}</b>
          <small>{m ? `${m.w}×${m.h} · ${m.kb} KB` : '—'}</small>
          <small className="a-imgfield-alt">{m?.alt ? 'Alt: ' + m.alt : 'Add alt text in the Media library'}</small>
        </div>
        <Btn size="sm" icon="Images" onClick={() => setOpen(true)}>Replace</Btn>
      </div>
      <MediaPicker open={open} current={value} onClose={() => setOpen(false)} onPick={(src) => { onChange(src); setOpen(false) }} />
    </div>
  )
}
export function ImagesField({ label, value = [], onChange }) {
  const [open, setOpen] = useState(null)
  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      <div className="a-imgs">
        {value.map((s, i) => <button type="button" key={i} className="a-imgfield-thumb" onClick={() => setOpen(i)}><img src={img(s)} alt="" /><em>{i + 1}</em></button>)}
      </div>
      <MediaPicker open={open !== null} current={value[open]} onClose={() => setOpen(null)} onPick={(src) => { const n = [...value]; n[open] = src; onChange(n); setOpen(null) }} />
    </div>
  )
}

// ---------- reorderable lists ----------
function useIds(arr) {
  const ref = useRef([])
  while (ref.current.length < arr.length) ref.current.push(uid())
  if (ref.current.length > arr.length) ref.current.length = arr.length
  return ref
}
function Handle({ controls }) {
  return <span className="a-grip" onPointerDown={(e) => { e.preventDefault(); controls.start(e) }} title="Drag to reorder"><Ic n="GripVertical" size={16} /></span>
}
function RItem({ id, children, className }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} className={className}
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
      whileDrag={{ scale: 1.015, boxShadow: '0 18px 40px -12px rgba(17,61,165,.35)', zIndex: 5 }}>
      {children(controls)}
    </Reorder.Item>
  )
}
export function SortList({ items, onChange, render, className = 'a-sort', itemClass = 'a-sort-item' }) {
  const ids = useIds(items)
  const reorder = (next) => { const arr = next.map((id) => items[ids.current.indexOf(id)]); ids.current = next; onChange(arr) }
  return (
    <Reorder.Group axis="y" values={ids.current} onReorder={reorder} className={className} as="ul">
      <AnimatePresence initial={false}>
        {items.map((it, i) => (
          <RItem key={ids.current[i]} id={ids.current[i]} className={itemClass}>
            {(controls) => render(it, i, <Handle controls={controls} />, () => { ids.current.splice(i, 1); onChange(items.filter((_, j) => j !== i)) })}
          </RItem>
        ))}
      </AnimatePresence>
    </Reorder.Group>
  )
}

export function ListField({ label, value = [], onChange, placeholder = 'New item' }) {
  return (
    <div className="a-field">
      <span className="a-label">{label}<em>{value.length}</em></span>
      <SortList items={value} onChange={onChange} render={(v, i, handle, remove) => (
        <div className="a-row">
          {handle}
          <input className="a-input flat" value={v} onChange={(e) => { const n = [...value]; n[i] = e.target.value; onChange(n) }} />
          <button type="button" className="a-x" onClick={remove} title="Remove"><Ic n="Trash2" size={15} /></button>
        </div>
      )} />
      <button type="button" className="a-add" onClick={() => onChange([...value, placeholder])}><Ic n="Plus" size={15} />Add item</button>
    </div>
  )
}

export function CardsField({ label, value = [], onChange, fields, title = 'title', blank, fixed }) {
  const [open, setOpen] = useState(null)
  return (
    <div className="a-field">
      <span className="a-label">{label}<em>{value.length}</em></span>
      <SortList items={value} onChange={onChange} itemClass="a-sort-item a-cardrow" render={(v, i, handle, remove) => (
        <>
          <div className="a-row">
            {handle}
            {v.icon && <span className="a-icon-sw sm"><Ic n={v.icon} size={15} /></span>}
            {(v.img || v.photo) && <img className="a-mini" src={img(v.img || v.photo)} alt="" />}
            <button type="button" className="a-cardrow-t" onClick={() => setOpen(open === i ? null : i)}>{v[title] || <i>Untitled</i>}</button>
            {!fixed && <button type="button" className="a-x" onClick={remove} title="Remove"><Ic n="Trash2" size={15} /></button>}
            <button type="button" className={`a-chev ${open === i ? 'on' : ''}`} onClick={() => setOpen(open === i ? null : i)}><Ic n="ChevronDown" size={16} /></button>
          </div>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div className="a-cardrow-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }}>
                <div className="a-cardrow-in">
                  {fields.map((f) => <FieldBy key={f.k} f={f} value={v[f.k]} onChange={(x) => { const n = [...value]; n[i] = { ...v, [f.k]: x }; onChange(n) }} />)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )} />
      {!fixed && blank && <button type="button" className="a-add" onClick={() => { onChange([...value, { ...blank }]); setOpen(value.length) }}><Ic n="Plus" size={15} />Add</button>}
    </div>
  )
}

export function FieldBy({ f, value, onChange }) {
  switch (f.type) {
    case 'textarea': return <AreaField label={f.label} hint={f.hint} value={value} onChange={onChange} />
    case 'image': return <ImageField label={f.label} value={value} onChange={onChange} />
    case 'images': return <ImagesField label={f.label} value={value} onChange={onChange} />
    case 'link': return <LinkField label={f.label} value={value} onChange={onChange} />
    case 'list': return <ListField label={f.label} value={value} onChange={onChange} />
    case 'cards': return <CardsField label={f.label} value={value} onChange={onChange} fields={f.fields} title={f.title} blank={f.blank} fixed={f.fixed} />
    case 'icon': return <IconField label={f.label} value={value} onChange={onChange} />
    case 'select': return <SelectField label={f.label} value={value} onChange={onChange} options={f.options} />
    case 'number': return <TextField type="number" label={f.label} value={value} onChange={onChange} />
    default: return <TextField label={f.label} hint={f.hint} big={f.big} value={value} onChange={onChange} />
  }
}

// ---------- overlays ----------
export function Modal({ open, onClose, title, children, wide, footer }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="a-modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className={`a-modal ${wide ? 'wide' : ''}`} role="dialog" aria-label={title} initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.3, ease }}>
            <header><h3>{title}</h3><button className="a-x" onClick={onClose} aria-label="Close"><Ic n="X" size={18} /></button></header>
            <div className="a-modal-body">{children}</div>
            {footer && <footer>{footer}</footer>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Empty({ icon = 'Sparkles', title, text, children }) {
  return <div className="a-empty"><span><Ic n={icon} size={24} /></span><b>{title}</b>{text && <p>{text}</p>}{children}</div>
}

export const ago = (iso) => {
  if (!iso) return '—'
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago'
  const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d + 'd ago'
}
export const initials = (n = '') => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?'
