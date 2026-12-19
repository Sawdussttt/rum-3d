import { ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export function Section({
  title,
  aside,
  children,
  collapsible = false,
  defaultOpen = true,
}: {
  title: string
  aside?: ReactNode
  children: ReactNode
  collapsible?: boolean
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const expanded = collapsible ? open : true

  return (
    <section className="border-b border-white/[0.055] px-4 py-4 last:border-b-0">
      <header className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => collapsible && setOpen((value) => !value)}
          className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted ${
            collapsible ? 'transition hover:text-cream-100' : 'cursor-default'
          }`}
        >
          {title}
          {collapsible && (
            <ChevronDown size={12} className={`transition-transform ${expanded ? '' : '-rotate-90'}`} />
          )}
        </button>
        {aside}
      </header>
      {expanded && <div className="animate-fade-up">{children}</div>}
    </section>
  )
}
