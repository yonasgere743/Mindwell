import { useState } from 'react'
import { useMindwell } from '../../context/MindwellContext'

const FACES = ['😔', '🙁', '😐', '🙂', '😄']
const TAGS = ['Anxious', 'Calm', 'Energetic', 'Sad', 'Hopeful', 'Tired']

export default function MoodCheckIn() {
  const { logMood, todayLog } = useMindwell()
  const [score, setScore] = useState(todayLog?.score ?? 0)
  const [tags, setTags] = useState(todayLog?.tags ?? [])
  const [saved, setSaved] = useState(false)

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  function submit(e) {
    e.preventDefault()
    if (!score) return
    logMood({ score, tags })
    setSaved(true)
  }

  return (
    <section className="card" aria-labelledby="mood-title">
      <div className="section-head">
        <h2 id="mood-title">Quick mood check-in</h2>
        {saved && <span className="meta">Saved for today</span>}
      </div>
      <form onSubmit={submit}>
        <p className="meta" id="mood-help">
          How are you feeling right now? 1 is heavy, 5 is bright.
        </p>
        <div className="mood-scale" role="radiogroup" aria-labelledby="mood-title" aria-describedby="mood-help">
          {FACES.map((face, i) => {
            const value = i + 1
            return (
              <button
                key={value}
                type="button"
                className={`mood-btn ${score === value ? 'selected' : ''}`}
                aria-checked={score === value}
                role="radio"
                onClick={() => setScore(value)}
              >
                <span aria-hidden>{face}</span>
                <span className="visually-hidden">Mood {value}</span>
              </button>
            )
          })}
        </div>
        <div className="tags" role="group" aria-label="Emotion tags">
          {TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`tag ${tags.includes(tag) ? 'on' : ''}`}
              aria-pressed={tags.includes(tag)}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        <button className="primary-btn" type="submit" disabled={!score}>
          Log mood
        </button>
      </form>
    </section>
  )
}
