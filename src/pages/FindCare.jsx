import AppShell from '../components/layout/AppShell'
import PsychiatristGrid from '../components/find/PsychiatristGrid'

export default function FindCare() {
  return (
    <AppShell kicker="Care team" title="Find a psychiatrist">
      <PsychiatristGrid />
    </AppShell>
  )
}
