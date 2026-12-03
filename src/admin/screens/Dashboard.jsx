import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAdmin, getIn, countDiff } from '../state.jsx'
import { getPages, countPh } from '../schema.js'
import { Ic, Card, Badge, Demo, PageHead, ago, initials, ease } from '../ui.jsx'

const day = 86400000
function series(subs, type, n = 14) {
  const out = Array(n).fill(0); const now = new Date(); now.setHours(23, 59, 59, 999)
  subs.filter((s) => !type || s.type === type).forEach((s) => { const k = Math.floor((now - new Date(s.date)) / day); if (k >= 0 && k < n) out[n - 1 - k]++ })
  return out
}
function Spark({ data, color = 'var(--a-primary)' }) {
  const max = Math.max(1, ...data); const w = 120, h = 36
  const pts = data.map((v, i) => [i * (w / (data.length - 1)), h - 4 - (v / max) * (h - 8)])
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={'g' + color.length} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <motion.path d={d + ` L ${w} ${h} L 0 ${h} Z`} fill={`url(#g${color.length})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} />
      <motion.path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease }} />
    </svg>
  )
}

function Kpi({ icon, label, value, sub, tone, data, demo, to, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.5, ease }}>
      <Link to={to} className={`a-card kpi kpi-${tone}`}>
        <div className="kpi-top"><span className="kpi-ic"><Ic n={icon} size={18} /></span>{demo && <Demo />}</div>
        <p className="kpi-l">{label}</p>
        <div className="kpi-row"><b>{value}</b>{data && <Spark data={data} color={tone === 'orange' ? 'var(--a-accent)' : 'var(--a-primary)'} />}</div>
        <small>{sub}</small>
      </Link>
    </motion.div>
  )
}

function Bars({ a, b }) {
  const max = Math.max(1, ...a.map((v, i) => v + b[i]))
  const labels = a.map((_, i) => { const d = new Date(Date.now() - (a.length - 1 - i) * day); return d.toLocaleDateString('en-GB', { day: 'numeric' }) })
  return (
    <div className="bars">
      {a.map((v, i) => (
        <div key={i} className="bar-col" title={`${v} contact · ${b[i]} waitlist`}>
          <div className="bar-stack">
            <motion.span className="bar-b" initial={{ height: 0 }} animate={{ height: (b[i] / max) * 100 + '%' }} transition={{ delay: 0.2 + i * 0.03, duration: 0.6, ease }} />
            <motion.span className="bar-a" initial={{ height: 0 }} animate={{ height: (v / max) * 100 + '%' }} transition={{ delay: 0.25 + i * 0.03, duration: 0.6, ease }} />
          </div>
          <small>{labels[i]}</small>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { draft, published, pending, activity, subs, session, publishedAt } = useAdmin()
  const pages = useMemo(() => getPages(draft), [draft])
  const rows = pages.map((p) => {
    const paths = p.sections.map((s) => s.path)
    const changed = paths.reduce((n, path) => n + countDiff(getIn(draft, path), getIn(published, path)), 0)
    const ph = paths.reduce((n, path) => n + countPh(getIn(draft, path)), 0)
    const last = activity.find((a) => a.target.startsWith(p.name + ' ·'))
    return { ...p, changed, ph, last }
  })
  const contact = subs.filter((s) => s.type === 'contact'); const wait = subs.filter((s) => s.type === 'waitlist')
  const c = draft.settings.contact
  const todo = [
    { t: 'Business email', ok: !countPh(c.email), to: '/admin/settings' },
    { t: 'Phone / WhatsApp', ok: !countPh(c.phone), to: '/admin/settings' },
    { t: 'Office location & hours', ok: !countPh(c.location) && !countPh(c.hours), to: '/admin/settings' },
    { t: 'Social media links', ok: draft.settings.socials.some((s) => s.url), to: '/admin/settings' },
    { t: 'Team names, roles & photos', ok: draft.team.every((m) => m.name && m.role), to: '/admin/team' },
    { t: 'A client testimonial', ok: draft.testimonials.some((t) => t.quote), to: '/admin/team' },
    { t: 'Case-study client & results', ok: draft.caseStudies.every((x) => x.client && x.results), to: '/admin/case-studies' },
    { t: 'Next cohort dates', ok: draft.courses.every((k) => k.cohorts?.some((x) => x.start)), to: '/admin/academy' },
  ]
  const done = todo.filter((t) => t.ok).length
  const hour = new Date().getHours()
  const hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <div className="dash">
      <PageHead eyebrow={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} title={`${hi}, ${session?.name?.split(' ')[0] || 'there'}`} sub="Here’s what’s happening across marqetise.com.">
        <a className="a-btn a-btn-ghost" href="./index.html#/" target="_blank" rel="noreferrer"><Ic n="ExternalLink" size={16} /><span>View site</span></a>
        <Link className="a-btn a-btn-primary" to="/admin/pages"><Ic n="SquarePen" size={16} /><span>Edit pages</span></Link>
      </PageHead>

      <div className="kpis">
        <Kpi i={0} to="/admin/pages" icon="FileText" tone="blue" label="Pages live" value={`${rows.filter((r) => !r.changed).length}/${rows.length}`} sub={publishedAt ? `Last published ${ago(publishedAt)}` : 'All pages published from the content doc'} />
        <Kpi i={1} to="/admin/pages" icon="History" tone={pending ? 'orange' : 'green'} label="Unpublished changes" value={pending} sub={pending ? 'Review in the preview, then publish' : 'Everything is live'} />
        <Kpi i={2} to="/admin/submissions" icon="Mail" tone="blue" label="Contact messages" value={contact.length} sub={`${contact.filter((s) => s.status === 'New').length} new · last 14 days`} data={series(subs, 'contact')} demo />
        <Kpi i={3} to="/admin/submissions" icon="Bell" tone="orange" label="Cyber waitlist" value={wait.length} sub={`${wait.filter((s) => s.status === 'New').length} new sign-ups`} data={series(subs, 'waitlist')} demo />
      </div>

      <div className="dash-grid">
        <Card title="Content status" icon="LayoutGrid" className="dash-status" pad={false} action={<Link to="/admin/pages" className="a-link-s">All pages <Ic n="ArrowRight" size={14} /></Link>}>
          <table className="a-table">
            <thead><tr><th>Page</th><th>Status</th><th className="hide-sm">Placeholders</th><th className="hide-sm">Last edit</th><th /></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.03 }}>
                  <td><Link to={'/admin/pages/' + r.id} className="a-pg"><span className="a-pg-ic"><Ic n={r.icon} size={16} /></span><span><b>{r.name}</b><small>{r.route}</small></span></Link></td>
                  <td>{r.changed ? <Badge tone="orange" dot>Unpublished edits</Badge> : <Badge tone="green" dot>Live</Badge>}</td>
                  <td className="hide-sm">{r.ph ? <span className="a-ph-n"><Ic n="CircleAlert" size={14} />{r.ph} to fill</span> : <span className="a-ok"><Ic n="CircleCheck" size={14} />Complete</span>}</td>
                  <td className="hide-sm a-muted">{r.last ? ago(r.last.at) : 'Imported'}</td>
                  <td><Link to={'/admin/pages/' + r.id} className="a-ic sm" title="Edit"><Ic n="Pencil" size={15} /></Link></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Info still needed" icon="ListChecks" className="dash-todo">
          <div className="todo-ring">
            <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" /><motion.circle cx="22" cy="22" r="18" className="on" initial={{ pathLength: 0 }} animate={{ pathLength: done / todo.length }} transition={{ duration: 1, ease }} /></svg>
            <div><b>{done}/{todo.length}</b><small>Real details added. Placeholders show on the site until filled.</small></div>
          </div>
          <ul className="todo">
            {todo.map((t) => <li key={t.t} className={t.ok ? 'ok' : ''}><Link to={t.to}><span className="todo-c">{t.ok ? <Ic n="Check" size={13} /> : null}</span>{t.t}<Ic n="ChevronRight" size={14} /></Link></li>)}
          </ul>
        </Card>

        <Card title="Submissions · last 14 days" icon="Activity" className="dash-chart" action={<Demo />}>
          <div className="chart-legend"><span><i className="la" />Contact <b>{contact.length}</b></span><span><i className="lb" />Waitlist <b>{wait.length}</b></span></div>
          <Bars a={series(subs, 'contact')} b={series(subs, 'waitlist')} />
          <ul className="mini-inbox">
            {subs.slice(0, 3).map((s) => (
              <li key={s.id}><Link to="/admin/submissions"><span className="a-av sm">{initials(s.name)}</span><span><b>{s.name}</b><small>{s.type === 'contact' ? s.interest + ' enquiry' : 'Joined the cyber waitlist'}</small></span>{s.status === 'New' && <Badge tone="blue">New</Badge>}<em>{ago(s.date)}</em></Link></li>
            ))}
          </ul>
        </Card>

        <Card title="Recent edits" icon="History" className="dash-activity">
          <ul className="feed">
            {activity.slice(0, 7).map((a, i) => (
              <motion.li key={a.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.05 }}>
                <span className={`feed-dot ${a.action === 'Published' ? 'pub' : a.who === 'System' ? 'sys' : ''}`}><Ic n={a.action === 'Published' ? 'Rocket' : a.who === 'System' ? 'Zap' : 'Pencil'} size={13} /></span>
                <div><p><b>{a.who}</b> {a.action.toLowerCase()} <span>{a.target}</span></p><small>{ago(a.at)}</small></div>
              </motion.li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
