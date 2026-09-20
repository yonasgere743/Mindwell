import { createContext, useContext, useMemo, useState } from 'react'

const MindwellContext = createContext(null)

const INITIAL_MOOD_WEEK = [
  { day: 'Mon', mood: 3, sleep: 6.5, stress: 62 },
  { day: 'Tue', mood: 4, sleep: 7.2, stress: 48 },
  { day: 'Wed', mood: 2, sleep: 5.8, stress: 71 },
  { day: 'Thu', mood: 3, sleep: 7.0, stress: 55 },
  { day: 'Fri', mood: 4, sleep: 7.8, stress: 41 },
  { day: 'Sat', mood: 5, sleep: 8.1, stress: 28 },
  { day: 'Sun', mood: 4, sleep: 7.4, stress: 36 },
]

const INITIAL_MONTH = [
  { week: 'W1', mood: 3.2, sleep: 6.8, stress: 58 },
  { week: 'W2', mood: 3.6, sleep: 7.1, stress: 51 },
  { week: 'W3', mood: 3.1, sleep: 6.4, stress: 64 },
  { week: 'W4', mood: 3.9, sleep: 7.5, stress: 42 },
]

const PATIENT = {
  name: 'Maya Chen',
  pronouns: 'she/her',
  plan: 'Continuity care',
}

export function MindwellProvider({ children }) {
  const [moodLogs, setMoodLogs] = useState([])
  const [weekly, setWeekly] = useState(INITIAL_MOOD_WEEK)
  const [monthly] = useState(INITIAL_MONTH)
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Session reminder: Dr. Okonkwo tomorrow at 9:30 AM', unread: true },
    { id: 2, text: 'Your weekly wellbeing summary is ready', unread: true },
    { id: 3, text: 'New message from care coordination', unread: false },
  ])
  const [appointments, setAppointments] = useState([
    {
      id: 'apt-1',
      date: 'Tomorrow',
      time: '9:30 AM',
      clinician: 'Dr. Amara Okonkwo',
      type: 'Follow-up · 45 min',
      joinable: false,
    },
    {
      id: 'apt-2',
      date: 'Today',
      time: 'Now',
      clinician: 'Dr. Julian Park',
      type: 'Check-in · 30 min',
      joinable: true,
    },
  ])
  const [bookings, setBookings] = useState([])
  const [chat, setChat] = useState([
    {
      id: 1,
      from: 'clinician',
      text: 'Hello Maya. Whenever you are ready, we can begin where we left off last week.',
      at: '10:02 AM',
    },
  ])
  const [sessionNotes, setSessionNotes] = useState('')

  function logMood({ score, tags }) {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'short' })
    const entry = {
      id: crypto.randomUUID(),
      score,
      tags,
      at: new Date().toISOString(),
    }
    setMoodLogs((prev) => [entry, ...prev])
    setWeekly((prev) =>
      prev.map((row) => (row.day === today ? { ...row, mood: score } : row)),
    )
  }

  function markNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  function sendChat(text) {
    const trimmed = text.trim()
    if (!trimmed) return
    setChat((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        from: 'patient',
        text: trimmed,
        at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      },
    ])
  }

  function bookSession({ psychiatrist, slot }) {
    const booking = {
      id: crypto.randomUUID(),
      clinician: psychiatrist.name,
      date: slot,
      time: slot,
      type: 'Consultation · 50 min',
      joinable: false,
    }
    setBookings((prev) => [booking, ...prev])
    setAppointments((prev) => [booking, ...prev])
    setNotifications((prev) => [
      {
        id: crypto.randomUUID(),
        text: `Booked ${psychiatrist.name} — ${slot}`,
        unread: true,
      },
      ...prev,
    ])
  }

  const unreadCount = notifications.filter((n) => n.unread).length
  const todayLog = moodLogs[0] ?? null

  const value = useMemo(
    () => ({
      patient: PATIENT,
      moodLogs,
      weekly,
      monthly,
      notifications,
      unreadCount,
      appointments,
      bookings,
      chat,
      sessionNotes,
      todayLog,
      logMood,
      markNotificationsRead,
      sendChat,
      setSessionNotes,
      bookSession,
    }),
    [
      moodLogs,
      weekly,
      monthly,
      notifications,
      unreadCount,
      appointments,
      bookings,
      chat,
      sessionNotes,
      todayLog,
    ],
  )

  return <MindwellContext.Provider value={value}>{children}</MindwellContext.Provider>
}

export function useMindwell() {
  const ctx = useContext(MindwellContext)
  if (!ctx) throw new Error('useMindwell must be used within MindwellProvider')
  return ctx
}
