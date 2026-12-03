import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Icon } from './motion.jsx'

export default function Ticket({ c, i = 0 }) {
  return (
    <motion.div className="ticket-wrap" initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}>
      <Link to={`/academy/${c.slug}`} className="ticket" aria-label={`${c.title} — view course`}>
        <div className="ticket-main">
          <div className="ticket-head">
            <span className="ticket-brand"><img src="./mark.png" alt="" /> Marqetise Academy</span>
            <span className="ticket-kind">Boarding pass</span>
          </div>
          <div className="ticket-route">
            <div><small>From</small><b>ACA</b></div>
            <div className="ticket-line"><span /><Icon name="Plane" size={18} /><span /></div>
            <div><small>To</small><b>{c.code}</b></div>
          </div>
          <h3>{c.title}</h3>
          <p>{c.purpose}</p>
          <div className="ticket-meta">
            <div><small>Duration</small><b>{c.duration}</b></div>
            <div><small>Delivery</small><b>{c.delivery}</b></div>
            <div><small>{c.unitLabel === 'Week' ? 'Weeks' : c.unitLabel + 's'}</small><b>{c.modules.length}</b></div>
          </div>
        </div>
        <div className="ticket-stub">
          <small>Fare</small>
          <b className="ticket-price">{c.price}</b>
          <div className="barcode" aria-hidden="true" />
          <span className="ticket-go">View course <Icon name="ArrowUpRight" size={16} /></span>
        </div>
      </Link>
    </motion.div>
  )
}
