import { useState } from 'react'
import { PSYCHIATRISTS, SPECIALTIES } from '../../data/psychiatrists'
import { useMindwell } from '../../context/MindwellContext'

export default function PsychiatristGrid() {
  const { bookSession } = useMindwell()
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [slot, setSlot] = useState('')
  const [toast, setToast] = useState('')

  const list = PSYCHIATRISTS.filter((d) => filter === 'All' || d.specialty.includes(filter))

  function confirm() {
    if (!selected || !slot) return
    bookSession({ psychiatrist: selected, slot })
    setSelected(null)
    setSlot('')
    setToast('Consultation booked. It now appears under Upcoming appointments.')
    window.setTimeout(() => setToast(''), 3200)
  }

  return (
    <>
      <div className="filters" role="group" aria-label="Specialty filters">
        {SPECIALTIES.map((s) => (
          <button key={s} type="button" className={`filter ${filter === s ? 'on' : ''}`} onClick={() => setFilter(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="doc-grid">
        {list.map((doc) => (
          <article key={doc.id} className="card doc-card">
            <div className={`doc-hero ${doc.tone}`} aria-hidden />
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{doc.name}</h2>
            <p className="meta">
              {doc.credentials} · {doc.specialty.join(' · ')}
            </p>
            <p>
              ★ {doc.rating} <span className="meta">({doc.reviews} reviews)</span>
            </p>
            <p className="meta">Next available: {doc.nextSlot}</p>
            <p>{doc.bio}</p>
            <button className="primary-btn" type="button" onClick={() => { setSelected(doc); setSlot(doc.slots[0]) }}>
              Book consultation
            </button>
          </article>
        ))}
      </div>
      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="book-title">
          <div className="modal">
            <h2 id="book-title">Book {selected.name}</h2>
            <p className="meta">Choose a time. All visits are 50-minute video consultations.</p>
            <div className="slot-grid">
              {selected.slots.map((s) => (
                <button key={s} type="button" className={`slot ${slot === s ? 'on' : ''}`} onClick={() => setSlot(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="ghost-btn" type="button" onClick={() => setSelected(null)}>
                Cancel
              </button>
              <button className="primary-btn" type="button" onClick={confirm}>
                Confirm booking
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  )
}
