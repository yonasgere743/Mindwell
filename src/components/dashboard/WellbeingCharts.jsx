import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMindwell } from '../../context/MindwellContext'

export default function WellbeingCharts() {
  const { weekly, monthly } = useMindwell()
  const [range, setRange] = useState('week')
  const data = range === 'week' ? weekly : monthly
  const xKey = range === 'week' ? 'day' : 'week'
  const avgSleep = (weekly.reduce((s, d) => s + d.sleep, 0) / weekly.length).toFixed(1)
  const avgStress = Math.round(weekly.reduce((s, d) => s + d.stress, 0) / weekly.length)
  const avgMood = (weekly.reduce((s, d) => s + d.mood, 0) / weekly.length).toFixed(1)

  return (
    <section className="grid charts-grid" aria-label="Wellbeing trends">
      <article className="card">
        <div className="section-head">
          <h2>Mood trend</h2>
          <div className="filters" role="group" aria-label="Chart range">
            <button type="button" className={`filter ${range === 'week' ? 'on' : ''}`} onClick={() => setRange('week')}>
              Weekly
            </button>
            <button type="button" className={`filter ${range === 'month' ? 'on' : ''}`} onClick={() => setRange('month')}>
              Monthly
            </button>
          </div>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d6a63" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#1d6a63" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#d5e2dd" vertical={false} />
              <XAxis dataKey={xKey} tick={{ fill: '#4d615c' }} />
              <YAxis domain={[0, 5]} tick={{ fill: '#4d615c' }} width={28} />
              <Tooltip />
              <Area type="monotone" dataKey="mood" stroke="#1d6a63" fill="url(#moodFill)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>
      <div className="stat-stack">
        <article className="card stat">
          <span className="meta">Average sleep</span>
          <strong>{avgSleep} hrs</strong>
          <div className="chart-wrap" style={{ height: 90 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly}>
                <Bar dataKey="sleep" fill="#8fc9bc" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="card stat">
          <span className="meta">Stress index</span>
          <strong>{avgStress}/100</strong>
          <p className="meta">Lower is calmer. Weekly mood average {avgMood}/5.</p>
        </article>
      </div>
    </section>
  )
}
