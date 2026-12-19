import { Viewport } from './three/Viewport'
import { HelpModal } from './ui/HelpModal'
import { LeftCatalog } from './ui/LeftCatalog'
import { RightPanel } from './ui/RightPanel'
import { Toast } from './ui/Toast'
import { TopBar } from './ui/TopBar'
import { ViewportOverlay } from './ui/ViewportOverlay'
import { useGlobalShortcuts } from './ui/useShortcuts'

export default function App() {
  useGlobalShortcuts()

  return (
    <div className="flex h-full min-h-0 flex-col">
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
    </div>
  )
}
