import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Wellbeing', icon: '◎' },
  { to: '/session', label: 'Video session', icon: '▣' },
  { to: '/find-care', label: 'Find a psychiatrist', icon: '✦' },
]

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Primary">
      <a className="brand" href="/" onClick={onClose}>
        <span className="brand-mark" aria-hidden>
          M
        </span>
        <span>
          <span className="brand-name">Mindwell</span>
          <small>Tele-psychiatry · wellbeing</small>
        </span>
      </a>
      <nav>
        <ul className="nav-list">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                onClick={onClose}
              >
                <span aria-hidden>{link.icon}</span>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="sidebar-foot">
        If you are in crisis, use the red hotline control or call local emergency services.
      </div>
    </aside>
  )
}
