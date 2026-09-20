import { useNavigate } from 'react-router-dom'
import { useMindwell } from '../../context/MindwellContext'

export default function Appointments() {
  const { appointments } = useMindwell()
  const navigate = useNavigate()

  return (
    <section className="card" aria-labelledby="appt-title">
      <div className="section-head">
        <h2 id="appt-title">Upcoming appointments</h2>
      </div>
      <div className="appt-list">
        {appointments.map((apt) => (
          <article key={apt.id} className="appt">
            <div>
              <strong>
                {apt.date} · {apt.time}
              </strong>
              <div className="meta">{apt.clinician}</div>
              <div className="meta">{apt.type}</div>
            </div>
            <button
              className="primary-btn"
              type="button"
              disabled={!apt.joinable}
              onClick={() => navigate('/session')}
            >
              Join session
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
