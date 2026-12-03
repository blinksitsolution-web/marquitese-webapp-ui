import { motion, useMotionValue, useSpring, useInView, useReducedMotion, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ICONS } from './icons.js'
import { img, useContent } from '../content/store.js'

export const ease = [0.22, 1, 0.36, 1]

export function Icon({ name, ...p }) {
  const C = ICONS[name] || ICONS.Circle
  return <C aria-hidden="true" strokeWidth={1.75} {...p} />
}

export function Page({ children, className = '' }) {
  return (
    <>
      <motion.main
        id="main"
        className={className}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.4, delay: 0.35 } }}
        exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.25 } }}
      >
        {children}
      </motion.main>
      <motion.div className="wipe" aria-hidden="true"
        initial={{ scaleY: 1, originY: 0 }} animate={{ scaleY: 0, originY: 0, transition: { duration: 0.7, ease } }}
        exit={{ scaleY: 0 }}
      >
        <span className="wipe-mark"><img src="./mark.png" alt="" /></span>
      </motion.div>
      <motion.div className="wipe" aria-hidden="true"
        initial={{ scaleY: 0, originY: 1 }} animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, originY: 1, transition: { duration: 0.45, ease } }}
      />
    </>
  )
}

export function Reveal({ children, delay = 0, y = 32, className = '', as = 'div', ...rest }) {
  const M = motion[as]
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, ease, delay }} {...rest}>
      {children}
    </M>
  )
}

export function Words({ text, className = '', delay = 0, as = 'h1', accentLast = false }) {
  const M = motion[as]
  const words = String(text || '').split(' ')
  return (
    <M key={text} className={className} aria-label={text} initial="h" whileInView="s" viewport={{ once: true }}
      transition={{ staggerChildren: 0.08, delayChildren: delay }}>
      {words.map((w, i) => (
        <span className="word" aria-hidden="true" key={i}>
          <motion.span className={accentLast && i === words.length - 1 ? 'accent-word' : ''}
            variants={{ h: { y: '110%', rotate: 4 }, s: { y: '0%', rotate: 0, transition: { duration: 0.9, ease } } }}>
            {w}
          </motion.span>
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </M>
  )
}

export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const reduce = useReducedMotion()
  const move = (e) => {
    if (reduce) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * strength)
    y.set((e.clientY - r.top - r.height / 2) * strength)
  }
  const leave = () => { x.set(0); y.set(0) }
  return (
    <motion.span ref={ref} className={`magnetic ${className}`} style={{ x, y }} onMouseMove={move} onMouseLeave={leave}>
      {children}
    </motion.span>
  )
}

export function Counter({ to, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView) return
    if (reduce) { setV(to); return }
    const c = animate(0, to, { duration: 1.6, ease, onUpdate: (n) => setV(Math.round(n)) })
    return () => c.stop()
  }, [inView, to, reduce])
  return <span ref={ref}>{prefix}{v.toLocaleString()}{suffix}</span>
}

export function Figure({ src, alt, className = '', label = 'Illustrative · AI-generated', eager = false, children }) {
  const media = useContent().media
  const m = media?.find((x) => x.src === src)
  if (m?.alt) alt = m.alt
  if (m && m.kind === 'Upload') label = ''
  return (
    <figure className={`fig ${className}`}>
      <img src={img(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      {label && <figcaption className="fig-label"><Icon name="Sparkles" size={12} />{label}</figcaption>}
      {children}
    </figure>
  )
}

export function Eyebrow({ children, light }) {
  return <p className={`eyebrow ${light ? 'light' : ''}`}><span className="dot" />{children}</p>
}

export function Placeholder({ children }) {
  return <span className="ph" title="Placeholder — awaiting real information">{children}</span>
}

// Shows real copy when it exists, otherwise a labelled placeholder.
export function Val({ v, ph }) {
  return v && !/to be provided/i.test(v) ? <>{v}</> : <Placeholder>{v || ph}</Placeholder>
}
