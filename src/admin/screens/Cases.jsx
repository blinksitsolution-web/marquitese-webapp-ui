import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin, uid } from '../state.jsx'
import { Ic, Btn, Badge, PageHead, Card, TextField, AreaField, ImageField, SelectField, Toggle, Empty, ease } from '../ui.jsx'
import { PreviewDrawer } from '../Preview.jsx'
import { img } from '../../content/store.js'

export default function Cases() {
  const { draft, update } = useAdmin()
  const list = draft.caseStudies
  const [sel, setSel] = useState(list[0]?.id)
  const [pv, setPv] = useState(false)
  const i = list.findIndex((x) => x.id === sel); const cs = list[i]
  const set = (k, v) => { const n = [...list]; n[i] = { ...cs, [k]: v }; update(['caseStudies'], n, `Case studies · ${cs.title}`) }
  const add = () => { const id = 'cs' + uid(); update(['caseStudies'], [...list, { id, title: 'New case study', tag: 'Category', img: '/img/case-1.webp', client: '', brief: '', results: '', concept: true, status: 'Draft' }], 'Case studies · added'); setSel(id) }
  return (
    <div className={`with-drawer ${pv ? 'pv-open' : ''}`}>
      <PageHead eyebrow="Content" title="Case studies" sub="Shown in “Selected work” on Home. Visuals are concept mockups until real client work is approved.">
        <Btn variant={pv ? 'primary' : 'ghost'} icon="MonitorPlay" onClick={() => setPv(!pv)}>Live preview</Btn>
        <Btn variant="primary" icon="Plus" onClick={add}>New case study</Btn>
      </PageHead>
      <div className="cs-layout">
        <div className="cs-list">
          {list.map((x, k) => (
            <motion.button key={x.id} className={`a-card nopad cs-card ${x.id === sel ? 'on' : ''}`} onClick={() => setSel(x.id)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.06, ease }}>
              <span className="cs-img"><img src={img(x.img)} alt="" />{x.concept && <em><Ic n="Sparkles" size={11} />Concept mockup</em>}</span>
              <span className="cs-b"><small>{x.tag}</small><b>{x.title}</b>
                <span className="cs-m"><Badge tone={x.status === 'Published' ? 'green' : 'gray'} dot>{x.status}</Badge>{!(x.client && x.results) && <span className="a-ph-n"><Ic n="CircleAlert" size={13} />Needs client details</span>}</span></span>
            </motion.button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {cs ? (
            <motion.div key={cs.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
              <Card>
                <div className="form-grid">
                  <div className="form-2"><TextField label="Title" big value={cs.title} onChange={(v) => set('title', v)} /><TextField label="Tag line" value={cs.tag} onChange={(v) => set('tag', v)} /></div>
                  <div className="form-2">
                    <SelectField label="Status" value={cs.status} onChange={(v) => set('status', v)} options={['Draft', 'Published']} />
                    <div className="a-field"><span className="a-label">Concept mockup label</span><Toggle on={cs.concept} onChange={(v) => set('concept', v)} label={cs.concept ? 'Labelled “Concept mockup · AI-generated”' : 'Real client work'} /></div>
                  </div>
                  <ImageField label="Cover image" value={cs.img} onChange={(v) => set('img', v)} />
                  <TextField label="Client" value={cs.client} placeholder="Client name — to be provided" onChange={(v) => set('client', v)} />
                  <AreaField label="Brief" value={cs.brief} placeholder="What the client needed" onChange={(v) => set('brief', v)} />
                  <AreaField label="Results" value={cs.results} placeholder="Approved, verifiable results only" onChange={(v) => set('results', v)} />
                </div>
                <div className="danger-row"><span>Delete this case study.</span><Btn variant="danger" size="sm" icon="Trash2" onClick={() => { update(['caseStudies'], list.filter((x) => x.id !== cs.id), 'Case studies · removed'); setSel(list.find((x) => x.id !== cs.id)?.id) }}>Delete</Btn></div>
              </Card>
            </motion.div>
          ) : <Empty icon="BriefcaseBusiness" title="No case studies" text="Create one to show it on Home." />}
        </AnimatePresence>
      </div>
      <PreviewDrawer open={pv} onClose={() => setPv(false)} route="/" focus={{ id: 'work', k: sel }} />
    </div>
  )
}
