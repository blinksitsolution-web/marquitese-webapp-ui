import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin, useField } from '../state.jsx'
import { Ic, Btn, Badge, PageHead, Card, SortList, TextField, AreaField, ImageField, LinkField, Toggle } from '../ui.jsx'
import { ROUTES } from '../schema.js'
import { DEFAULTS, img } from '../../content/store.js'
import { isDemoMode } from '../../api/mode.js'

const F = ({ path, label, area, ...p }) => { const [v, set] = useField(path, label === undefined ? undefined : 'Settings · ' + label); return area ? <AreaField label={label} value={v} onChange={set} {...p} /> : <TextField label={label} value={v} onChange={set} {...p} /> }
const Counter = ({ n, max }) => <span className={`cc ${n > max ? 'over' : ''}`}>{n}/{max}</span>

function ColorField({ label, value, onChange, def }) {
  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      <div className="color-f">
        <label className="color-sw" style={{ background: value }}><input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} /></label>
        <input className="a-input mono" value={value} onChange={(e) => onChange(e.target.value)} />
        {value.toUpperCase() !== def && <button className="a-link-s" onClick={() => onChange(def)}><Ic n="Undo2" size={13} />Reset</button>}
      </div>
      <div className="tints">{[95, 85, 65, 40, 0].map((t) => <span key={t} style={{ background: `color-mix(in srgb, ${value} ${100 - t}%, white)` }} />)}{[20, 40].map((t) => <span key={'d' + t} style={{ background: `color-mix(in srgb, ${value} ${100 - t}%, black)` }} />)}</div>
    </div>
  )
}

export default function Settings() {
  const { draft, update, resetAll, toast } = useAdmin()
  const [tab, setTab] = useState('contact')
  const s = draft.settings
  const set = (k, v, label) => update(['settings', k], v, 'Settings · ' + label)
  const tabs = [{ k: 'general', label: 'General', icon: 'Settings' }, { k: 'contact', label: 'Contact', icon: 'Phone' }, { k: 'socials', label: 'Socials', icon: 'AtSign' }, { k: 'seo', label: 'SEO', icon: 'Globe' }, { k: 'brand', label: 'Brand colours', icon: 'Palette' }, { k: 'nav', label: 'Navigation', icon: 'Navigation' }, { k: 'data', label: 'Data', icon: 'HardDrive' }]
  const exportJson = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' })); a.download = 'content.json'; a.click(); toast('content.json downloaded') }
  const importJson = async (f) => { try { const j = JSON.parse(await f.text()); if (!j.pages || !j.settings) throw 0; update([], { ...DEFAULTS, ...j }, 'Settings · imported content.json'); toast('Content imported as a draft') } catch { toast('That file isn’t a Marqetise content.json', 'err') } }
  return (
    <div>
      <PageHead eyebrow="Settings" title="Site settings" sub="Details used across every page: contact info, socials, SEO, brand colours and navigation." />
      <div className="set-layout">
        <nav className="set-nav">
          {tabs.map((t) => (
            <button key={t.k} className={tab === t.k ? 'on' : ''} onClick={() => setTab(t.k)}>
              {tab === t.k && <motion.span layoutId="setpill" className="a-nav-pill" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              <Ic n={t.icon} size={17} /><span>{t.label}</span>
            </button>
          ))}
        </nav>
        <AnimatePresence mode="wait">
          <motion.div key={tab} className="set-body" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
            {tab === 'general' && <Card title="General" icon="Settings"><div className="form-grid">
              <div className="form-2"><F path={['settings', 'siteName']} label="Site name" /><F path={['settings', 'tagline']} label="Tagline" /></div>
              <LinkField label="Header button (on every page)" value={s.navCta} onChange={(v) => set('navCta', v, 'header button')} />
              <F path={['settings', 'footerNote']} label="Footer note" area />
            </div></Card>}
            {tab === 'contact' && <Card title="Contact details" icon="Phone" action={<Badge tone="orange" dot>Placeholders until you add real details</Badge>}><div className="form-grid">
              <p className="a-hint">Shown on the Contact page and in the footer of every page.</p>
              <div className="form-2"><F path={['settings', 'contact', 'email']} label="Email" type="email" /><F path={['settings', 'contact', 'phone']} label="Phone / WhatsApp" /></div>
              <F path={['settings', 'contact', 'location']} label="Office location" />
              <F path={['settings', 'contact', 'hours']} label="Business hours" />
            </div></Card>}
            {tab === 'socials' && <Card title="Social profiles" icon="AtSign" action={<Btn size="sm" icon="Plus" onClick={() => set('socials', [...s.socials, { name: 'New network', url: '' }], 'socials')}>Add</Btn>}>
              <p className="a-hint mb">Shown in the footer. Leave a URL empty to keep it as a placeholder.</p>
              <SortList items={s.socials} onChange={(v) => set('socials', v, 'socials')} itemClass="a-sort-item soc-row" render={(x, i, h, rm) => (
                <div className="a-row">{h}<span className="a-icon-sw sm"><Ic n="Globe" size={14} /></span>
                  <input className="a-input flat soc-n" value={x.name} onChange={(e) => { const n = [...s.socials]; n[i] = { ...x, name: e.target.value }; set('socials', n, 'socials') }} />
                  <input className="a-input flat" placeholder="https://…" value={x.url} onChange={(e) => { const n = [...s.socials]; n[i] = { ...x, url: e.target.value }; set('socials', n, 'socials') }} />
                  {x.url ? <Badge tone="green" dot>Linked</Badge> : <Badge>Placeholder</Badge>}
                  <button className="a-x" onClick={rm}><Ic n="Trash2" size={15} /></button></div>
              )} />
            </Card>}
            {tab === 'seo' && <div className="seo-grid">
              <Card title="Search & sharing" icon="Globe"><div className="form-grid">
                <div className="cc-wrap"><F path={['settings', 'seo', 'title']} label="Meta title" /><Counter n={s.seo.title.length} max={60} /></div>
                <div className="cc-wrap"><F path={['settings', 'seo', 'description']} label="Meta description" area /><Counter n={s.seo.description.length} max={160} /></div>
                <F path={['settings', 'seo', 'keywords']} label="Keywords" hint="Comma separated" />
                <ImageField label="Social share image" value={s.seo.ogImage} onChange={(v) => update(['settings', 'seo', 'ogImage'], v, 'Settings · SEO')} />
              </div></Card>
              <div className="seo-prev">
                <Card title="Google preview" icon="Search"><div className="g-prev"><small><img src="./favicon.png" alt="" />marqetise.com</small><b>{s.seo.title}</b><p>{s.seo.description}</p></div></Card>
                <Card title="Social card" icon="Send" pad={false}><div className="og-prev"><img src={img(s.seo.ogImage)} alt="" /><div><small>MARQETISE.COM</small><b>{s.seo.title}</b><p>{s.seo.description}</p></div></div></Card>
              </div>
            </div>}
            {tab === 'brand' && <div className="seo-grid">
              <Card title="Brand colours" icon="Palette"><div className="form-grid">
                <ColorField label="Primary · blue" value={s.colors.primary} def="#113DA5" onChange={(v) => update(['settings', 'colors', 'primary'], v, 'Settings · brand colours')} />
                <ColorField label="Accent · orange" value={s.colors.accent} def="#F36409" onChange={(v) => update(['settings', 'colors', 'accent'], v, 'Settings · brand colours')} />
                <p className="a-hint"><Ic n="Info" size={13} /> Blue leads; orange is kept for the target dot and the main button on each screen. Keep enough contrast with white text.</p>
              </div></Card>
              <Card title="Preview" icon="Eye"><div className="brand-prev" style={{ '--p': s.colors.primary, '--a': s.colors.accent }}>
                <div className="bp-hero"><img src="./logo-white.png" alt="" /><b>Beyond <span>marketing.</span></b><span className="bp-btn">Book a consultation <i><Ic n="ArrowUpRight" size={14} /></i></span></div>
                <div className="bp-row"><span className="bp-chip"><i />Now enrolling</span><span className="bp-target"><i /></span><span className="bp-ghost">Explore the Academy</span></div>
                <p className="bp-type"><b>Bricolage Grotesque</b> for headings · Inter Tight for text · <code>JetBrains Mono</code> for labels</p>
              </div></Card>
            </div>}
            {tab === 'nav' && <Card title="Main navigation" icon="Navigation" action={<Btn size="sm" icon="Plus" onClick={() => set('nav', [...s.nav, { label: 'New link', to: '/', badge: '', visible: true }], 'navigation')}>Add link</Btn>}>
              <div className="nav-prev"><img src="./logo.png" alt="" /><span>{s.nav.filter((l) => l.visible).map((l, i) => <em key={i}>{l.label}{l.badge && <i>{l.badge}</i>}</em>)}</span><b>{s.navCta.label}</b></div>
              <SortList items={s.nav} onChange={(v) => set('nav', v, 'navigation')} itemClass="a-sort-item nav-row" render={(l, i, h, rm) => {
                const ch = (k, v) => { const n = [...s.nav]; n[i] = { ...l, [k]: v }; set('nav', n, 'navigation') }
                return (
                  <div className="a-row">{h}
                    <input className="a-input flat" value={l.label} onChange={(e) => ch('label', e.target.value)} aria-label="Label" />
                    <span className="a-select sm"><select value={l.to} onChange={(e) => ch('to', e.target.value)}>{ROUTES.map((r) => <option key={r.to} value={r.to}>{r.to}</option>)}</select><Ic n="ChevronDown" size={14} /></span>
                    <input className="a-input flat nav-badge-in" placeholder="Badge" value={l.badge} onChange={(e) => ch('badge', e.target.value)} aria-label="Badge" />
                    <Toggle on={l.visible} onChange={(v) => ch('visible', v)} />
                    <button className="a-x" onClick={rm}><Ic n="Trash2" size={15} /></button>
                  </div>
                )
              }} />
            </Card>}
            {tab === 'data' && <Card title="Content data" icon="HardDrive"><div className="data-rows">
              <div><span><b>Export content.json</b><small>Download all site content (the same shape the site reads).</small></span><Btn icon="Download" onClick={exportJson}>Export</Btn></div>
              <div><span><b>Import content.json</b><small>Loads a file as a draft. Review it in the preview, then publish.</small></span><label className="a-btn a-btn-default"><Ic n="Upload" size={16} /><span>Import</span><input type="file" accept="application/json" hidden onChange={(e) => e.target.files[0] && importJson(e.target.files[0])} /></label></div>
              <div className="danger"><span><b>Reset to original copy</b><small>{isDemoMode() ? 'Clears edits and uploads in this browser and restores the Marqetise copy, including the sample inbox.' : 'Restores pages, services, courses and media to the original copy on the server. Form submissions are kept.'}</small></span><Btn variant="danger" icon="Undo2" onClick={() => confirm('Reset all content to the original Marqetise copy?') && resetAll()}>Reset</Btn></div>
            </div></Card>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
