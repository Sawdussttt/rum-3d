import { Layers, MousePointer2, Palette, Sun, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useUIStore, type RightTab } from '../store/useUIStore'
import { useT } from '../i18n'
import { InspectorTab } from './tabs/InspectorTab'
import { LightingTab } from './tabs/LightingTab'
import { PalettesTab } from './tabs/PalettesTab'
import { TexturesTab } from './tabs/TexturesTab'

const TABS: { id: RightTab; labelKey: 'tabs.inspector' | 'tabs.palettes' | 'tabs.textures' | 'tabs.lighting'; icon: LucideIcon }[] = [
  { id: 'inspector', labelKey: 'tabs.inspector', icon: MousePointer2 },
  { id: 'palettes', labelKey: 'tabs.palettes', icon: Palette },
  { id: 'textures', labelKey: 'tabs.textures', icon: Layers },
  { id: 'lighting', labelKey: 'tabs.lighting', icon: Sun },
]

export function RightPanel() {
  const tab = useUIStore((state) => state.rightTab)
  const setTab = useUIStore((state) => state.setRightTab)
  const rightOpen = useUIStore((state) => state.rightOpen)
  const setRightOpen = useUIStore((state) => state.setRightOpen)
  const t = useT()

  return (
    <aside
      className={`panel absolute inset-y-0 right-0 z-30 flex w-[336px] max-w-[92vw] flex-col border-l transition-transform duration-300 lg:relative lg:translate-x-0 ${
        rightOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="flex items-center gap-1 border-b border-white/[0.055] p-2">
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative flex flex-1 flex-col items-center gap-1 rounded-lg py-2 transition ${
                active
                  ? 'bg-white/[0.07] text-ember-300'
                  : 'text-muted hover:bg-white/[0.03] hover:text-cream-100'
              }`}
            >
              <Icon size={15} />
              <span className="text-[9px] font-medium tracking-wide">{t(item.labelKey)}</span>
              {active && <span className="absolute inset-x-3 -bottom-[9px] h-[2px] rounded-full bg-ember-400/70" />}
            </button>
          )
        })}
        <button type="button" onClick={() => setRightOpen(false)} className="icon-btn ml-1 lg:hidden">
          <X size={14} />
        </button>
      </div>

      <div className="scroll-thin flex-1 overflow-y-auto">
        {tab === 'inspector' && <InspectorTab />}
        {tab === 'palettes' && <PalettesTab />}
        {tab === 'textures' && <TexturesTab />}
        {tab === 'lighting' && <LightingTab />}
      </div>
    </aside>
  )
}
