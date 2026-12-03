import { Eyebrow, Words, Reveal, Figure, Icon } from './motion.jsx'
import { motion } from 'framer-motion'

export default function PageHero({ eyebrow, title, text, children, dark = false, visual, chips = [], orbit = false, compact = false }) {
  return (
    <section data-section="hero" className={`phero ${dark ? 'dark' : ''} ${compact ? 'compact' : ''} ${visual || orbit ? 'has-visual' : ''}`}>
      <div className="phero-grid" aria-hidden="true" />
      <div className="phero-blob" aria-hidden="true" />
      {visual && (
        <motion.div className="phero-visual" initial={{ opacity: 0, y: 60, rotate: 8 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <Figure src={visual.src} alt={visual.alt} eager />
          {chips.map((c, i) => <span key={c.t + i} className={`phero-chip glass c${i + 1}`}>{c.icon ? <Icon name={c.icon} size={18} /> : <span className="dot" />}{c.t}</span>)}
        </motion.div>
      )}
      {orbit && (
        <motion.div className="phero-orbitv" aria-hidden="true" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.5 }}>
          <span /><span /><span />
          <div className="orbit-plane"><Icon name="Plane" size={26} /></div>
          <img src="./mark.png" alt="" />
        </motion.div>
      )}
      <div className="container">
        <Reveal><Eyebrow light={dark}>{eyebrow}</Eyebrow></Reveal>
        <Words text={title} className="phero-title" accentLast />
        {text && <Reveal delay={0.3}><p className="phero-text">{text}</p></Reveal>}
        {children}
      </div>
    </section>
  )
}
