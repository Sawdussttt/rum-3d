import { Check, Info } from 'lucide-react'
import { useUIStore } from '../store/useUIStore'

export function Toast() {
  const toast = useUIStore((state) => state.toast)
  if (!toast) return null

  const success = toast.tone === 'success'
  const warn = toast.tone === 'warn'

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 px-4">
      <div
        className={`flex animate-fade-up items-center gap-2 rounded-full border px-4 py-2 text-[11.5px] shadow-panel backdrop-blur-xl ${
          success
            ? 'border-emerald-400/30 bg-emerald-950/80 text-emerald-100'
            : warn
              ? 'border-amber-400/30 bg-amber-950/80 text-amber-100'
              : 'border-white/10 bg-shell-850/90 text-cream-100'
        }`}
      >
        {success ? <Check size={13} /> : <Info size={13} />}
        {toast.text}
      </div>
    </div>
  )
}
