import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAdmin, getIn, countDiff } from '../state.jsx'
import { getPages, countPh } from '../schema.js'
import { Ic, Badge, PageHead, Tabs, ago, ease } from '../ui.jsx'

export default function Pages() {
  const { draft, published, activity } = useAdmin()
  const [view, setView] = useState('grid')
  const pages = useMemo(() => getPages(draft).map((p) => {
    const paths = p.sections.map((s) => s.path)
    return { ...p, changed: paths.reduce((n, x) => n + countDiff(getIn(draft, x), getIn(published, x)), 0), ph: paths.reduce((n, x) => n + countPh(getIn(draft, x)), 0), last: activity.find((a) => a.target.startsWith(p.name + ' ·')) }
  }), [draft, published, activity])
  return (
    <div>
      <PageHead eyebrow="Content" title="Pages" sub="All 8 landing pages. Open one to edit it section by section with a live preview.">
        <Tabs id="pv" value={view} onChange={setView} tabs={[{ k: 'grid', label: 'Grid', icon: 'LayoutGrid' }, { k: 'list', label: 'List', icon: 'List' }]} />
      </PageHead>
      <div className={view === 'grid' ? 'pg-grid' : 'pg-list'}>
        {pages.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.5, ease }} layout>
            <Link to={'/admin/pages/' + p.id} className="a-card pg-card nopad">
              <div className="pg-thumb">
                <img src={`./admin-assets/thumbs/${p.id.replace('course-', 'course-')}.webp`} alt="" loading="lazy" />
                <span className="pg-route">{p.route}</span>
                <span className="pg-open"><Ic n="SquarePen" size={15} />Edit page</span>
              </div>
              <div className="pg-body">
                <div className="pg-title"><span className="a-pg-ic"><Ic n={p.icon} size={16} /></span><b>{p.name}</b></div>
                <div className="pg-meta">
                  {p.changed ? <Badge tone="orange" dot>Unpublished edits</Badge> : <Badge tone="green" dot>Live</Badge>}
                  <span>{p.sections.length} sections</span>
                  {p.ph > 0 && <span className="a-ph-n"><Ic n="CircleAlert" size={13} />{p.ph}</span>}
                  <span className="pg-last">{p.last ? ago(p.last.at) : 'Imported'}</span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
