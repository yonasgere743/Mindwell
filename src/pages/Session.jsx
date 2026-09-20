import { useState } from 'react'
import AppShell from '../components/layout/AppShell'
import VideoStage, { SessionSidebar } from '../components/session/VideoSession'

export default function Session() {
  const [muted, setMuted] = useState(false)
  const [cameraOn, setCameraOn] = useState(true)
  const [sharing, setSharing] = useState(false)
  const [chatOpen, setChatOpen] = useState(true)

  function onControl(action) {
    if (action === 'mute') setMuted((v) => !v)
    if (action === 'camera') setCameraOn((v) => !v)
    if (action === 'share') setSharing((v) => !v)
    if (action === 'sidebar') setChatOpen((v) => !v)
  }

  return (
    <AppShell kicker="Secure telehealth" title="Session with Dr. Park">
      <div className="session-layout" style={{ gridTemplateColumns: chatOpen ? undefined : '1fr' }}>
        <VideoStage
          muted={muted}
          cameraOn={cameraOn}
          sharing={sharing}
          chatOpen={chatOpen}
          onControl={onControl}
        />
        <SessionSidebar open={chatOpen} />
      </div>
    </AppShell>
  )
}
