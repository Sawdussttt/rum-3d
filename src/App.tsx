import { Viewport } from './three/Viewport'
import { useAmbientAudio } from './audio/useAmbientAudio'
import { HelpModal } from './ui/HelpModal'
import { LeftCatalog } from './ui/LeftCatalog'
import { MainMenu } from './ui/MainMenu'
import { RightPanel } from './ui/RightPanel'
import { SavedRoomsModal } from './ui/SavedRoomsModal'
import { Toast } from './ui/Toast'
import { TopBar } from './ui/TopBar'
import { ViewportOverlay } from './ui/ViewportOverlay'
import { useGlobalShortcuts } from './ui/useShortcuts'

export default function App() {
  useGlobalShortcuts()
  useAmbientAudio()

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <TopBar />
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <LeftCatalog />
        <main className="relative min-w-0 flex-1">
          <Viewport />
          <ViewportOverlay />
        </main>
        <RightPanel />
      </div>
      <Toast />
      <HelpModal />
      <MainMenu />
      <SavedRoomsModal />
    </div>
  )
}
