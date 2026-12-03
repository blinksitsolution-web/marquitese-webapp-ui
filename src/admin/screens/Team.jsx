import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin, uid } from '../state.jsx'
import { Ic, Btn, Badge, PageHead, Tabs, SortList, TextField, AreaField, ImageField, Toggle, Modal, ease } from '../ui.jsx'
import { PreviewDrawer } from '../Preview.jsx'
import { img } from '../../content/store.js'

function MemberModal({ m, onClose, onSave }) {
  const [v, setV] = useState(m)
  return (
    <Modal open={!!m} onClose={onClose} title={m?.name ? 'Edit team member' : 'Team member'} footer={<><Btn variant="ghost" onClick={onClose}>Cancel</Btn><Btn variant="primary" icon="Check" onClick={() => onSave(v)}>Save member</Btn></>}>
      {v && <div className="form-grid">
        <div className="form-2"><TextField label="Full name" value={v.name} placeholder="Name" onChange={(x) => setV({ ...v, name: x })} /><TextField label="Role" value={v.role} placeholder="e.g. Founder & Lead Strategist" onChange={(x) => setV({ ...v, role: x })} /></div>
        <AreaField label="Short bio" value={v.bio} placeholder="Optional" onChange={(x) => setV({ ...v, bio: x })} />
        <ImageField label="Photo" value={v.photo} onChange={(x) => setV({ ...v, photo: x })} />
        <p className="a-hint">Use real, approved photos only. AI-generated people should not be presented as staff.</p>
      </div>}
    </Modal>
  )
}

export default function Team() {
  const { draft, update } = useAdmin()
  const [tab, setTab] = useState('team')
  const [edit, setEdit] = useState(null)
  const [pv, setPv] = useState(false)
  const team = draft.team; const tq = draft.testimonials
  const saveM = (v) => { const i = team.findIndex((x) => x.id === v.id); const n = [...team]; i < 0 ? n.push(v) : (n[i] = v); update(['team'], n, 'About · Team'); setEdit(null) }
  const setT = (i, k, v) => { const n = [...tq]; n[i] = { ...tq[i], [k]: v }; update(['testimonials'], n, 'Home · Testimonial') }
  return (
    <div className={`with-drawer ${pv ? 'pv-open' : ''}`}>
      <PageHead eyebrow="Content" title="Team & testimonials" sub="Team cards on the About page and the client testimonial on Home. Empty fields show as labelled placeholders.">
        <Btn variant={pv ? 'primary' : 'ghost'} icon="MonitorPlay" onClick={() => setPv(!pv)}>Live preview</Btn>
        {tab === 'team' ? <Btn variant="primary" icon="UserPlus" onClick={() => setEdit({ id: 't' + uid(), name: '', role: '', photo: '', bio: '', visible: true })}>Add member</Btn>
          : <Btn variant="primary" icon="Plus" onClick={() => update(['testimonials'], [...tq, { id: 'q' + uid(), quote: '', name: '', role: '', company: '', published: false }], 'Home · Testimonial')}>Add testimonial</Btn>}
      </PageHead>
      <Tabs id="tt" value={tab} onChange={setTab} tabs={[{ k: 'team', label: 'Team', icon: 'Users', count: team.length }, { k: 'testimonials', label: 'Testimonials', icon: 'Quote', count: tq.length }]} />
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="mt">
          {tab === 'team' ? (
            <div className="team-grid">
              {team.map((m, i) => (
                <motion.div key={m.id} className={`a-card team-c ${m.visible === false ? 'off' : ''}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, ease }}>
                  <div className={`team-photo ${m.photo ? '' : 'ph'}`}>{m.photo ? <img src={img(m.photo)} alt="" /> : <><Ic n="UserRound" size={34} /><small>Photo to be provided</small></>}</div>
                  <div className="team-info">
                    <b className={m.name ? '' : 'is-ph'}>{m.name || `Team member ${i + 1}`}</b>
                    <small className={m.role ? '' : 'is-ph'}>{m.role || 'Role — to be provided'}</small>
                  </div>
                  <div className="team-act">
                    <Toggle on={m.visible !== false} onChange={(v) => { const n = [...team]; n[i] = { ...m, visible: v }; update(['team'], n, 'About · Team') }} label="Show" />
                    <span>
                      <button className="a-ic sm" title="Edit" onClick={() => setEdit(m)}><Ic n="Pencil" size={15} /></button>
                      <button className="a-ic sm" title="Remove" onClick={() => update(['team'], team.filter((x) => x.id !== m.id), 'About · Team')}><Ic n="Trash2" size={15} /></button>
                    </span>
                  </div>
                </motion.div>
              ))}
              <button className="course-add team-add" onClick={() => setEdit({ id: 't' + uid(), name: '', role: '', photo: '', bio: '', visible: true })}><Ic n="UserPlus" size={22} /><b>Add team member</b></button>
            </div>
          ) : (
            <SortList items={tq} onChange={(n) => update(['testimonials'], n, 'Home · Testimonial')} className="a-sort tq-list" itemClass="a-sort-item a-card tq" render={(t, i, handle, remove) => (
              <div className="tq-in">
                <div className="tq-h">{handle}<span className="tq-q"><Ic n="Quote" size={18} /></span><b>{t.name || 'Client testimonial'}</b>
                  {i === tq.findIndex((x) => x.published) && t.published && <Badge tone="blue">Shown on Home</Badge>}
                  <span className="sp" /><Toggle on={t.published} onChange={(v) => setT(i, 'published', v)} label="Published" />
                  <button className="a-x" onClick={remove} title="Remove"><Ic n="Trash2" size={15} /></button></div>
                <AreaField label="Quote" value={t.quote} placeholder="Client testimonial — to be provided" onChange={(v) => setT(i, 'quote', v)} />
                <div className="form-3">
                  <TextField label="Client name" value={t.name} placeholder="Client name" onChange={(v) => setT(i, 'name', v)} />
                  <TextField label="Role" value={t.role} placeholder="Role" onChange={(v) => setT(i, 'role', v)} />
                  <TextField label="Company" value={t.company} placeholder="Company" onChange={(v) => setT(i, 'company', v)} />
                </div>
                <p className="a-hint">Only publish testimonials the client has approved for use.</p>
              </div>
            )} />
          )}
        </motion.div>
      </AnimatePresence>
      <MemberModal key={edit?.id} m={edit} onClose={() => setEdit(null)} onSave={saveM} />
      <PreviewDrawer open={pv} onClose={() => setPv(false)} route={tab === 'team' ? '/about' : '/'} focus={{ id: tab === 'team' ? 'team' : 'work', k: tab }} />
    </div>
  )
}
