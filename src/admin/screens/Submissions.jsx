import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { isDemoMode } from '../../api/mode.js'
import { Ic, Btn, Badge, Demo, PageHead, Card, Tabs, Empty, ago, initials, ease } from '../ui.jsx'

const TONE = { New: 'blue', Read: 'gray', Replied: 'green', Archived: 'gray' }
export default function Submissions() {
  const { subs, setSubs, toast } = useAdmin()
  const [tab, setTab] = useState('all'); const [status, setStatus] = useState('Inbox'); const [q, setQ] = useState('')
  const [sel, setSel] = useState(subs[0]?.id)
  const list = subs.filter((s) => (tab === 'all' || s.type === tab) && (status === 'Inbox' ? s.status !== 'Archived' : s.status === status) && (s.name + s.email + (s.message || '')).toLowerCase().includes(q.toLowerCase()))
  const s = subs.find((x) => x.id === sel)
  const set = (id, patch) => setSubs((all) => all.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const open = (x) => { setSel(x.id); if (x.status === 'New') set(x.id, { status: 'Read' }) }
  const exportCsv = () => {
    const cols = ['date', 'type', 'status', 'name', 'email', 'phone', 'company', 'interest', 'message']
    const csv = [cols.join(','), ...list.map((x) => cols.map((c) => `"${String(x[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'marqetise-submissions.csv'; a.click()
    toast(`Exported ${list.length} submissions`)
  }
  const nNew = (t) => subs.filter((x) => (t === 'all' || x.type === t) && x.status === 'New').length
  return (
    <div>
      <PageHead eyebrow="Engage" title="Submissions" sub={isDemoMode() ? 'Contact and waitlist forms from this browser show up here, next to the sample messages.' : 'Contact-form messages and Cybersecurity waitlist sign-ups.'}>
        <Demo />
        <Btn variant="ghost" icon="Download" onClick={exportCsv}>Export CSV</Btn>
      </PageHead>
      <div className="inbox">
        <Card pad={false} className="inbox-list">
          <div className="inbox-top">
            <Tabs id="st" value={tab} onChange={setTab} tabs={[{ k: 'all', label: 'All', count: nNew('all') || null }, { k: 'contact', label: 'Contact', icon: 'Mail', count: nNew('contact') || null }, { k: 'waitlist', label: 'Waitlist', icon: 'Bell', count: nNew('waitlist') || null }]} />
            <div className="inbox-filters">
              <span className="a-search"><Ic n="Search" size={15} /><input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} /></span>
              <span className="a-select sm"><select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">{['Inbox', 'New', 'Read', 'Replied', 'Archived'].map((o) => <option key={o}>{o}</option>)}</select><Ic n="ChevronDown" size={14} /></span>
            </div>
          </div>
          <ul>
            <AnimatePresence initial={false}>
              {list.map((x) => (
                <motion.li key={x.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                  <button className={`msg ${x.id === sel ? 'on' : ''} ${x.status === 'New' ? 'new' : ''}`} onClick={() => open(x)}>
                    <span className={`a-av ${x.type === 'waitlist' ? 'orange' : ''}`}>{initials(x.name)}</span>
                    <span className="msg-b">
                      <span className="msg-r1"><b>{x.name}</b><em>{ago(x.date)}</em></span>
                      <span className="msg-r2"><Ic n={x.type === 'contact' ? 'Mail' : 'Bell'} size={12} />{x.type === 'contact' ? x.interest : 'Cybersecurity waitlist'}{!x.demo && <Badge tone="green">Live form</Badge>}</span>
                      <span className="msg-p">{x.message || x.email}</span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
            {!list.length && <Empty icon="Inbox" title="Nothing here" text="No submissions match these filters." />}
          </ul>
        </Card>
        <AnimatePresence mode="wait">
          {s ? (
            <motion.div key={s.id} className="inbox-detail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
              <Card>
                <div className="msg-head">
                  <span className={`a-av lg ${s.type === 'waitlist' ? 'orange' : ''}`}>{initials(s.name)}</span>
                  <div><h2>{s.name}</h2><a href={`mailto:${s.email}`}>{s.email}</a></div>
                  <Badge tone={TONE[s.status]} dot>{s.status}</Badge>
                </div>
                <div className="msg-facts">
                  <div><small>Type</small><b>{s.type === 'contact' ? 'Contact form' : 'Waitlist'}</b></div>
                  <div><small>Interested in</small><b>{s.interest}</b></div>
                  <div><small>Received</small><b>{new Date(s.date).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</b></div>
                  {s.phone && <div><small>Phone</small><b>{s.phone}</b></div>}
                  {s.company && <div><small>Business</small><b>{s.company}</b></div>}
                </div>
                {s.message ? <div className="msg-body"><Ic n="Quote" size={18} /><p>{s.message}</p></div> : <div className="msg-body muted"><p>Joined the Cybersecurity waitlist — wants to hear when awareness sessions and services open.</p></div>}
                <div className="msg-act">
                  <a className="a-btn a-btn-primary" href={`mailto:${s.email}?subject=${encodeURIComponent('Re: your Marqetise enquiry')}`} onClick={() => set(s.id, { status: 'Replied' })}><Ic n="Reply" size={16} /><span>Reply by email</span></a>
                  <Btn icon="CircleCheck" onClick={() => { set(s.id, { status: 'Replied' }); toast('Marked as replied') }}>Mark replied</Btn>
                  <Btn icon="MailOpen" onClick={() => set(s.id, { status: 'New' })}>Mark unread</Btn>
                  <Btn icon="Archive" variant="ghost" onClick={() => { set(s.id, { status: 'Archived' }); toast('Archived') }}>Archive</Btn>
                </div>
                {s.demo && <p className="a-hint mt"><Ic n="Info" size={13} /> This is a sample entry for the demo. Real entries from the site’s forms are tagged “Live form”.</p>}
              </Card>
            </motion.div>
          ) : <Empty icon="Inbox" title="Select a submission" />}
        </AnimatePresence>
      </div>
    </div>
  )
}
