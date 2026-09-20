import AppShell from '../components/layout/AppShell'
import MoodCheckIn from '../components/dashboard/MoodCheckIn'
import WellbeingCharts from '../components/dashboard/WellbeingCharts'
import Appointments from '../components/dashboard/Appointments'
import { useMindwell } from '../context/MindwellContext'

export default function Dashboard() {
  const { patient } = useMindwell()

  return (
    <AppShell kicker="Patient dashboard" title={`Good morning, ${patient.name.split(' ')[0]}`}>
      <div className="grid" style={{ gap: 18 }}>
        <div className="grid dash-grid">
          <MoodCheckIn />
          <Appointments />
        </div>
        <WellbeingCharts />
      </div>
    </AppShell>
  )
}
