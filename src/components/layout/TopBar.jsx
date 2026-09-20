import { useEffect, useRef, useState } from 'react'
import { useMindwell } from '../../context/MindwellContext'

export default function TopBar({ title, kicker, onMenu }) {
  const { patient, notifications, unreadCount, markNotificationsRead } = useMindwell()
  const [openNotes, setOpenNotes] = useState(false)
  const [crisis, setCrisis] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function onDoc(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenNotes(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="icon-btn mobile-toggle" type="button" aria-label="Open navigation" onClick={onMenu}>
          ☰
        </button>
        <div>
          <p className="page-kicker">{kicker}</p>
          <h1 className="page-title">{title}</h1>
        </div>
      </div>
      <div className="top-actions">
        <button className="crisis-btn" type="button" onClick={() => setCrisis(true)}>
          Crisis hotline
        </button>
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button
            className="icon-btn"
            type="button"
            aria-label={`Notifications, ${unreadCount} unread`}
            onClick={() => {
              setOpenNotes((v) => !v)
              markNotificationsRead()
            }}
          >
            🔔
            {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </button>
          {openNotes && (
            <ul className="menu" role="list">
              {notifications.map((n) => (
                <li key={n.id} className={n.unread ? 'unread' : ''}>
                  {n.text}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="profile-chip">
          <span className="avatar" aria-hidden>
            MC
          </span>
          <div>
            <strong>{patient.name}</strong>
            <div className="meta">{patient.pronouns}</div>
          </div>
        </div>
      </div>
      {crisis && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="crisis-title">
          <div className="modal">
            <h2 id="crisis-title">Immediate support</h2>
            <p>
              If you are in the United States, call or text <strong>988</strong> (Suicide &amp; Crisis Lifeline).
              Elsewhere, contact your local emergency number. This shortcut is always available from any page.
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="ghost-btn" type="button" onClick={() => setCrisis(false)}>
                Close
              </button>
              <a className="primary-btn" href="tel:988" style={{ textDecoration: 'none' }}>
                Call 988
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
