import { useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function AppShell({ title, kicker, children }) {
  const [navOpen, setNavOpen] = useState(false)

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      {navOpen && (
        <button
          type="button"
          className="modal-backdrop"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
          style={{ background: 'rgba(15,28,34,0.35)', zIndex: 25 }}
        />
      )}
      <div className="main" id="main">
        <TopBar title={title} kicker={kicker} onMenu={() => setNavOpen(true)} />
        {children}
      </div>
    </div>
  )
}
