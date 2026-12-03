import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAdmin } from '../state.jsx'
import { Ic, Btn, Badge, PageHead, Card, Tabs, AreaField, fileToMedia, Empty, ease } from '../ui.jsx'
import { img } from '../../content/store.js'
import { isDemoMode } from '../../api/mode.js'

function usage(draft, src) {
  const out = []
  const walk = (v, path) => {
    if (typeof v === 'string') { if (v === src) out.push(path) }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, i]))
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'media' && walk(x, [...path, k]))
  }
  walk(draft, [])
  const name = (p) => {
    if (p[0] === 'pages') return `${{ home: 'Home', about: 'About', services: 'Services', academy: 'Academy', cyber: 'Cybersecurity', contact: 'Contact', course: 'Course pages' }[p[1]]} · ${p[2]}`
    if (p[0] === 'services') return `Service · ${draft.services[p[1]]?.title}`
    if (p[0] === 'courses') return `Course · ${draft.courses[p[1]]?.title}`
    if (p[0] === 'units') return `Unit card · ${draft.units[p[1]]?.short}`
    if (p[0] === 'caseStudies') return `Case study · ${draft.caseStudies[p[1]]?.title}`
    if (p[0] === 'settings') return 'SEO · social share image'
    return p.join(' · ')
  }
  return out.map(name)
}

export default function Media() {
  const { draft, update, toast } = useAdmin()
  const [tab, setTab] = useState('all'); const [q, setQ] = useState(''); const [view, setView] = useState('grid')
  const [sel, setSel] = useState(draft.media[0]?.id); const [drag, setDrag] = useState(false)
  const media = draft.media
  const counts = { all: media.length, Illustration: media.filter((m) => m.kind === 'Illustration').length, Logo: media.filter((m) => m.kind === 'Logo').length, Upload: media.filter((m) => m.kind === 'Upload').length }
  const list = media.filter((m) => (tab === 'all' || m.kind === tab) && (m.name + ' ' + m.alt).toLowerCase().includes(q.toLowerCase()))
  const m = media.find((x) => x.id === sel)
  const used = useMemo(() => (m ? usage(draft, m.src) : []), [draft, m])
  const missingAlt = media.filter((x) => !x.alt).length
  const upload = async (files) => {
    const items = []
    for (const f of files) if (f.type.startsWith('image/')) items.push(await fileToMedia(f))
    if (!items.length) return
    update(['media'], [...items, ...media], `Media · uploaded ${items.length} file${items.length > 1 ? 's' : ''}`)
    setSel(items[0].id); setTab('all'); toast(`${items.length} image${items.length > 1 ? 's' : ''} uploaded — add alt text.`)
  }
  const setAlt = (v) => update(['media', media.indexOf(m), 'alt'], v, `Media · alt text for ${m.name}`)
  return (
    <div>
      <PageHead eyebrow="Content" title="Media library" sub={`${media.length} files · AI-generated illustrations and logo files. ${isDemoMode() ? 'Uploads are resized and kept in this browser until demo data is reset.' : 'Uploads are stored on the server and go live when you publish.'}`}>
        <label className="a-btn a-btn-primary"><Ic n="Upload" size={17} /><span>Upload images</span><input type="file" accept="image/*" multiple hidden onChange={(e) => upload([...e.target.files])} /></label>
      </PageHead>
      <motion.label className={`drop ${drag ? 'on' : ''}`} onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload([...e.dataTransfer.files]) }}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <input type="file" accept="image/*" multiple hidden onChange={(e) => upload([...e.target.files])} />
        <span className="drop-ic"><Ic n="CloudUpload" size={24} /></span>
        <div><b>Drop images here or <u>browse</u></b><small>PNG, JPG or WebP · converted to WebP, max 1600px · remember to add alt text</small></div>
        {missingAlt > 0 && <Badge tone="orange" dot>{missingAlt} missing alt text</Badge>}
      </motion.label>
      <div className="media-bar">
        <Tabs id="mt" value={tab} onChange={setTab} tabs={[{ k: 'all', label: 'All', count: counts.all }, { k: 'Illustration', label: 'Illustrations', count: counts.Illustration }, { k: 'Logo', label: 'Logos', count: counts.Logo }, { k: 'Upload', label: 'Uploads', count: counts.Upload }]} />
        <span className="a-search"><Ic n="Search" size={16} /><input placeholder="Search by name or alt text…" value={q} onChange={(e) => setQ(e.target.value)} /></span>
        <Tabs id="mv" value={view} onChange={setView} tabs={[{ k: 'grid', label: '', icon: 'LayoutGrid' }, { k: 'list', label: '', icon: 'List' }]} />
      </div>
      <div className="media-layout">
        <div className={view === 'grid' ? 'media-grid' : 'media-list'}>
          {list.length ? list.map((x, k) => (
            <motion.button key={x.id} layout className={`media-item ${x.id === sel ? 'on' : ''}`} onClick={() => setSel(x.id)} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(k, 12) * 0.025, ease }}>
              <span className={`media-img ${x.kind === 'Logo' ? 'logo' : ''} ${x.src.includes('white') ? 'dark' : ''}`}><img src={img(x.src)} alt={x.alt} loading="lazy" /></span>
              <span className="media-meta"><b>{x.name}</b><small>{x.w}×{x.h} · {x.kb} KB</small></span>
              {x.generated && <em className="media-ai">AI</em>}
              {!x.alt && <em className="media-noalt" title="Missing alt text"><Ic n="CircleAlert" size={12} /></em>}
            </motion.button>
          )) : <Empty icon="Images" title="No matching media" text="Try another search or upload new images." />}
        </div>
        <AnimatePresence mode="wait">
          {m && (
            <motion.div key={m.id} className="media-detail" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }}>
              <Card pad={false}>
                <div className={`md-prev ${m.kind === 'Logo' ? 'logo' : ''} ${m.src.includes('white') ? 'dark' : ''}`}><img src={img(m.src)} alt={m.alt} /></div>
                <div className="md-info">
                  <div className="md-name"><b>{m.name}</b>{m.generated ? <Badge tone="blue"><Ic n="Sparkles" size={11} />AI-generated · illustrative</Badge> : <Badge>{m.kind}</Badge>}</div>
                  <dl><dt>Dimensions</dt><dd>{m.w} × {m.h}px</dd><dt>Size</dt><dd>{m.kb} KB</dd><dt>Path</dt><dd className="mono">{m.src.startsWith('data:') ? 'Stored in browser' : m.src}</dd></dl>
                  <AreaField label="Alt text" value={m.alt} onChange={setAlt} placeholder="Describe the image for screen readers" hint={m.alt ? 'Good alt text describes what’s shown, briefly.' : 'Missing — needed for accessibility and SEO.'} />
                  <div className="md-used"><span className="a-label">Used in {used.length} place{used.length === 1 ? '' : 's'}</span>
                    <ul>{used.length ? used.map((u, k) => <li key={k}><Ic n="Link2" size={13} />{u}</li>) : <li className="a-muted">Not used on any page yet</li>}</ul></div>
                  <div className="md-act">
                    {!m.src.startsWith('data:') && <Btn size="sm" icon="Copy" onClick={() => { navigator.clipboard?.writeText(m.src); toast('Path copied') }}>Copy path</Btn>}
                    <a className="a-btn a-btn-default a-btn-sm" href={img(m.src)} download={m.name}><Ic n="Download" size={15} /><span>Download</span></a>
                    {m.kind === 'Upload' && <Btn size="sm" variant="danger" icon="Trash2" onClick={() => { update(['media'], media.filter((x) => x.id !== m.id), `Media · deleted ${m.name}`); setSel(media[0]?.id) }}>Delete</Btn>}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
