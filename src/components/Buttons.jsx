import { Link } from 'react-router-dom'
import { Magnetic, Icon } from './motion.jsx'

export function Btn({ to, children, variant = 'primary', icon = 'ArrowUpRight', type, onClick }) {
  const inner = (
    <>
      <span>{children}</span>
      <span className="btn-ico"><Icon name={icon} size={16} /></span>
    </>
  )
  return (
    <Magnetic>
      {to ? <Link to={to} className={`btn btn-${variant}`}>{inner}</Link>
        : <button type={type || 'button'} onClick={onClick} className={`btn btn-${variant}`}>{inner}</button>}
    </Magnetic>
  )
}
