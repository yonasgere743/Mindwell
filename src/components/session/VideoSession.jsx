import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMindwell } from '../../context/MindwellContext'

export default function VideoStage({ muted, cameraOn, sharing, chatOpen, onControl }) {
  const navigate = useNavigate()

  return (
    <div className="video-stage">
      <div className="main-feed" aria-label="Psychiatrist video">
        {sharing ? (
          <div className="feed-person">
            <p>You are sharing your screen</p>
            <p className="meta" style={{ color: '#c9ddd8' }}>
              Simulated share · wellbeing dashboard preview
            </p>
          </div>
        ) : (
          <div className="feed-person">
            <div className="feed-avatar">JP</div>
            <strong>Dr. Julian Park</strong>
            <p className="meta" style={{ color: '#c9ddd8' }}>
              Connected · encrypted session
            </p>
          </div>
        )}
      </div>
      <div className={`pip ${cameraOn ? '' : 'off'}`} aria-label="Your video">
        {cameraOn ? 'You · Maya' : 'Camera off'}
      </div>
      <div className="controls" role="toolbar" aria-label="Call controls">
        <button
          className={`ctrl ${muted ? 'on' : ''}`}
          type="button"
          aria-pressed={muted}
          aria-label="Mute audio"
          onClick={() => onControl('mute')}
        >
          {muted ? '🔇' : '🎙️'}
        </button>
        <button
          className={`ctrl ${cameraOn ? 'on' : ''}`}
          type="button"
          aria-pressed={cameraOn}
          aria-label="Toggle camera"
          onClick={() => onControl('camera')}
        >
          📷
        </button>
        <button
          className={`ctrl ${sharing ? 'on' : ''}`}
          type="button"
          aria-pressed={sharing}
          aria-label="Share screen"
          onClick={() => onControl('share')}
        >
          🖥️
        </button>
        <button
          className={`ctrl ${chatOpen ? 'on' : ''}`}
          type="button"
          aria-pressed={chatOpen}
          aria-label="Toggle chat and notes"
          onClick={() => onControl('sidebar')}
        >
          💬
        </button>
        <button className="ctrl end" type="button" aria-label="End call" onClick={() => navigate('/')}>
          ✕
        </button>
      </div>
    </div>
  )
}

export function SessionSidebar({ open }) {
  const { chat, sendChat, sessionNotes, setSessionNotes } = useMindwell()
  const [tab, setTab] = useState('chat')
  const [draft, setDraft] = useState('')

  if (!open) return null

  function onSend(e) {
    e.preventDefault()
    sendChat(draft)
    setDraft('')
  }

  return (
    <aside className="card sidebar-panel" aria-label="Session tools">
      <div className="tabs" role="tablist">
        <button type="button" className={`tab ${tab === 'chat' ? 'active' : ''}`} role="tab" aria-selected={tab === 'chat'} onClick={() => setTab('chat')}>
          Live chat
        </button>
        <button type="button" className={`tab ${tab === 'notes' ? 'active' : ''}`} role="tab" aria-selected={tab === 'notes'} onClick={() => setTab('notes')}>
          Session notes
        </button>
      </div>
      {tab === 'chat' ? (
        <>
          <div className="chat-list" role="log" aria-live="polite">
            {chat.map((m) => (
              <div key={m.id} className={`bubble ${m.from}`}>
                <div>{m.text}</div>
                <div className="meta">{m.at}</div>
              </div>
            ))}
          </div>
          <form className="chat-form" onSubmit={onSend}>
            <label className="visually-hidden" htmlFor="chat-input">
              Message
            </label>
            <input
              id="chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message"
            />
            <button className="primary-btn" type="submit">
              Send
            </button>
          </form>
        </>
      ) : (
        <form className="notes-form" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="notes">
            Private notes
          </label>
          <textarea
            id="notes"
            value={sessionNotes}
            onChange={(e) => setSessionNotes(e.target.value)}
            placeholder="Private notes stay on this device for this demo."
          />
        </form>
      )}
    </aside>
  )
}
