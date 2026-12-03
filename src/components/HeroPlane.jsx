import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

const PLANE = 'M 30 0 L -20 -18 L -9 0 L -20 18 Z'

function Flight({ id, viewBox, d, end, target, className, scale = 1.4 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  useEffect(() => { try { ref.current?.setCurrentTime?.(0) } catch { /* noop */ } }, [])
  return (
    <svg ref={ref} className={`flight ${reduce ? 'is-static' : ''} ${className}`} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <mask id={`m-${id}`} maskUnits="userSpaceOnUse">
          <path d={d} pathLength="1" className="flight-mask" fill="none" stroke="#fff" strokeWidth="14" />
        </mask>
        <filter id={`g-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={d} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="3" strokeDasharray="1 14" strokeLinecap="round" mask={`url(#m-${id})`} />
      <g className="target" transform={`translate(${target[0]} ${target[1]})`}>
        <circle className="pulse p1" r="40" fill="none" stroke="#F36409" strokeWidth="2" />
        <circle className="pulse p2" r="40" fill="none" stroke="#F36409" strokeWidth="2" />
        <circle r="38" fill="none" stroke="#F36409" strokeWidth="5" />
        <circle r="26" fill="#F36409" filter={`url(#g-${id})`} />
      </g>
      {reduce ? (
        <g transform={`translate(${end[0]} ${end[1]}) rotate(${end[2]}) scale(${scale})`}>
          <path d={PLANE} fill="#fff" />
        </g>
      ) : (
        <g opacity="0">
          <set attributeName="opacity" to="1" begin="0.5s" fill="freeze" />
          <animateMotion dur="2.8s" begin="0.5s" fill="freeze" rotate="auto" path={d} calcMode="spline" keyTimes="0;1" keySplines="0.5 0 0.25 1" />
          <g transform={`scale(${scale})`}>
            <path d={PLANE} fill="#fff" style={{ filter: 'drop-shadow(0 10px 18px rgba(4,16,60,.45))' }} />
            <path d="M -9 0 L -20 -18 L 30 0 Z" fill="rgba(17,61,165,.18)" />
          </g>
        </g>
      )}
    </svg>
  )
}

export default function HeroPlane() {
  return (
    <>
      <Flight id="d" className="flight-desk" viewBox="0 0 1440 900"
        d="M 560 980 C 720 880, 980 860, 1030 640 S 1100 300, 1222 232"
        end={[1222, 232, -34]} target={[1262, 196]} />
      <Flight id="m" className="flight-mob" viewBox="0 0 400 860" scale={0.9}
        d="M -40 700 C 80 640, 120 520, 220 520 S 330 420, 300 250 S 316 180, 330 160"
        end={[330, 160, -60]} target={[344, 130]} />
    </>
  )
}
