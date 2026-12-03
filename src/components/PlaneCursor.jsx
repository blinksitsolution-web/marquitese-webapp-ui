import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import { useEffect, useState, useRef } from 'react'

// A small plane that replaces the cursor inside its parent (desktop, fine pointers only).
export default function PlaneCursor({ targetRef }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(-100), y = useMotionValue(-100), r = useMotionValue(-45)
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 })
  const sr = useSpring(r, { stiffness: 120, damping: 18 })
  const [on, setOn] = useState(false)
  const [hide, setHide] = useState(false)
  const last = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const el = targetRef.current
    if (!el || reduce || !window.matchMedia('(pointer: fine)').matches) return
    el.classList.add('has-plane-cursor')
    const move = (e) => {
      const b = el.getBoundingClientRect()
      const nx = e.clientX - b.left, ny = e.clientY - b.top
      const dx = nx - last.current.x, dy = ny - last.current.y
      if (Math.hypot(dx, dy) > 4) r.set((Math.atan2(dy, dx) * 180) / Math.PI)
      last.current = { x: nx, y: ny }
      x.set(nx); y.set(ny)
      setHide(!!e.target.closest('a,button'))
    }
    const enter = () => setOn(true), leave = () => setOn(false)
    el.addEventListener('mousemove', move); el.addEventListener('mouseenter', enter); el.addEventListener('mouseleave', leave)
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseenter', enter); el.removeEventListener('mouseleave', leave); el.classList.remove('has-plane-cursor') }
  }, [targetRef, reduce, x, y, r])
  if (reduce) return null
  return (
    <motion.div className="plane-cursor" aria-hidden="true" style={{ x: sx, y: sy, rotate: sr, opacity: on && !hide ? 1 : 0 }}>
      <svg width="34" height="34" viewBox="-24 -24 48 48"><path d="M 20 0 L -14 -12 L -6 0 L -14 12 Z" fill="#fff" stroke="#113DA5" strokeWidth="2" strokeLinejoin="round" /></svg>
    </motion.div>
  )
}
