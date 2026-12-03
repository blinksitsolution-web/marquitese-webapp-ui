import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { Ic, Btn, PageHead, Card, SortList, TextField, AreaField, ImageField, IconField, ListField, Empty, ease } from '../ui.jsx'
import { PreviewDrawer } from '../Preview.jsx'
import { img } from '../../content/store.js'

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40)

export default function Services() {
  const { draft, update } = useAdmin()
  const list = draft.services
  const [sel, setSel] = useState(0)
  const [pv, setPv] = useState(false)
  const s = list[sel]
  const set = (k, v) => { const n = [...list]; n[sel] = { ...s, [k]: v }; update(['services'], n, `Services · ${s.title}`) }
  const add = () => { const n = [...list, { slug: 'service-' + (list.length + 1), icon: 'Sparkles', title: 'New service', img: '/img/svc-social.webp', blurb: '', items: [] }]; update(['services'], n, 'Services · added a service'); setSel(n.length - 1) }
  const remove = (i) => { update(['services'], list.filter((_, j) => j !== i), 'Services · removed a service'); setSel(Math.max(0, i - 1)) }
  return (
    <div className={`with-drawer ${pv ? 'pv-open' : ''}`}>
      <PageHead eyebrow="Content" title="Services" sub="The six Digital Growth services shown on Home and the Services page. Drag to reorder.">
        <Btn variant={pv ? 'primary' : 'ghost'} icon="MonitorPlay" onClick={() => setPv(!pv)}>Live preview</Btn>
        <Btn variant="primary" icon="Plus" onClick={add}>Add service</Btn>
      </PageHead>
      <div className="md">
        <Card className="md-list" pad={false} title={`${list.length} services`} icon="ListOrdered">
          <SortList items={list} onChange={(n) => { update(['services'], n, 'Services · reordered'); setSel(n.indexOf(s)) }} itemClass="a-sort-item md-item" render={(v, i, handle) => (
            <div className={`md-row ${i === sel ? 'on' : ''}`}>
              {handle}
              <button className="md-btn" onClick={() => setSel(i)}>
                <span className="md-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="a-icon-sw"><Ic n={v.icon} size={16} /></span>
                <span className="md-t"><b>{v.title}</b><small>{v.items.length} inclusions</small></span>
              </button>
            </div>
          )} />
        </Card>
        <AnimatePresence mode="wait">
          {s ? (
            <motion.div key={sel + s.slug} className="md-detail" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.25, ease }}>
              <Card>
                <div className="svc-hero">
                  <img src={img(s.img)} alt="" />
                  <div><span className="a-icon-sw lg"><Ic n={s.icon} size={22} /></span><h2>{s.title}</h2><small>marqetise.com/#/services#{s.slug}</small></div>
                </div>
                <div className="form-grid">
                  <TextField label="Service title" big value={s.title} onChange={(v) => set('title', v)} />
                  <div className="form-2">
                    <IconField label="Icon" value={s.icon} onChange={(v) => set('icon', v)} />
                    <TextField label="Anchor (URL slug)" value={s.slug} onChange={(v) => set('slug', slugify(v))} hint="Used for links like /services#social" />
                  </div>
                  <AreaField label="Short description" value={s.blurb} onChange={(v) => set('blurb', v)} hint="Shown on hover in the Home services list and under the title on the Services page." />
                  <ImageField label="Illustration" value={s.img} onChange={(v) => set('img', v)} />
                  <ListField label="What’s included" value={s.items} onChange={(v) => set('items', v)} placeholder="New inclusion" />
                </div>
                <div className="danger-row"><span>Remove this service from the site.</span><Btn variant="danger" size="sm" icon="Trash2" onClick={() => remove(sel)}>Delete service</Btn></div>
              </Card>
            </motion.div>
          ) : <Empty icon="Megaphone" title="No services yet" text="Add your first service." />}
        </AnimatePresence>
      </div>
      <PreviewDrawer open={pv} onClose={() => setPv(false)} route="/services" focus={s ? { id: 'svc-' + s.slug, k: sel } : null} />
    </div>
  )
}
