import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MindwellProvider } from './context/MindwellContext'
import Dashboard from './pages/Dashboard'
import Session from './pages/Session'
import FindCare from './pages/FindCare'

export default function App() {
  return (
    <MindwellProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/session" element={<Session />} />
          <Route path="/find-care" element={<FindCare />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MindwellProvider>
  )
}
