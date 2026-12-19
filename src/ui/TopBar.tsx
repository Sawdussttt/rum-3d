import {
  Check,
  ChevronDown,
  FolderOpen,
  Grid3x3,
  HelpCircle,
  ImageDown,
  Menu,
  Redo2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { presetById, roomPresets } from '../data/presets'
import { serializeRoom, useRoomStore } from '../store/useRoomStore'
import { useUIStore } from '../store/useUIStore'
import { resetCamera } from '../three/CameraRig'

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function PresetMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const presetId = useRoomStore((state) => state.presetId)
  const loadPreset = useRoomStore((state) => state.loadPreset)
  const clearRoom = useRoomStore((state) => state.clearRoom)
  const notify = useUIStore((state) => state.notify)

  useEffect(() => {
    if (!open) return
    const handler = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handler)
    return () => document.removeEventListener('pointerdown', handler)
  }, [open])

  const current = presetById.get(presetId)
  const gradientOf = (id: string) => {
    const preset = presetById.get(id)
    if (!preset) return 'linear-gradient(135deg,#2a231d,#161310)'
    return `linear-gradient(135deg, ${preset.snapshot.surfaces.wallBack.color} 0%, ${preset.snapshot.surfaces.floor.color} 55%, ${preset.snapshot.surfaces.wallLeft.color} 100%)`
  }

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} className="ghost-btn">
        <span className="hidden text-[10px] uppercase tracking-[0.12em] text-muted sm:inline">Комната</span>
        <span className="max-w-[120px] truncate text-[11px] text-cream-100">{current?.name ?? 'Своя комната'}</span>
        <ChevronDown size={13} className={`text-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-[300px] animate-fade-up rounded-2xl border border-white/[0.08] bg-shell-850/98 p-1.5 shadow-panel backdrop-blur-xl">
          <p className="px-2.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
            Готовые комнаты
          </p>
          {roomPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                loadPreset(preset.id)
                resetCamera()
                setOpen(false)
                notify(`Загружен шаблон «${preset.name}»`, 'success')
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-white/[0.05]"
            >
              <span
                className="h-10 w-14 shrink-0 rounded-md ring-1 ring-white/10"
                style={{ background: gradientOf(preset.id) }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11.5px] text-cream-100">{preset.name}</span>
                <span className="block truncate text-[9.5px] text-muted">{preset.subtitle}</span>
              </span>
              {presetId === preset.id && <Check size={13} className="shrink-0 text-ember-300" />}
            </button>
          ))}
          <div className="my-1 h-px bg-white/[0.06]" />
          <button
            type="button"
            onClick={() => {
              clearRoom()
              setOpen(false)
              notify('Комната очищена')
            }}
            className="w-full rounded-lg px-2.5 py-2 text-left text-[11px] text-muted transition hover:bg-white/[0.05] hover:text-cream-100"
          >
            Очистить комнату
          </button>
        </div>
      )}
    </div>
  )
}

export function TopBar() {
  const undo = useRoomStore((state) => state.undo)
  const redo = useRoomStore((state) => state.redo)
  const canUndo = useRoomStore((state) => state.past.length > 0)
  const canRedo = useRoomStore((state) => state.future.length > 0)
  const importSnapshot = useRoomStore((state) => state.importSnapshot)
  const gridVisible = useUIStore((state) => state.gridVisible)
  const toggleGrid = useUIStore((state) => state.toggleGrid)
  const requestScreenshot = useUIStore((state) => state.requestScreenshot)
  const setHelpOpen = useUIStore((state) => state.setHelpOpen)
  const setLeftOpen = useUIStore((state) => state.setLeftOpen)
  const setRightOpen = useUIStore((state) => state.setRightOpen)
  const notify = useUIStore((state) => state.notify)
  const fileRef = useRef<HTMLInputElement>(null)

  const saveProject = () => {
    const payload = serializeRoom(useRoomStore.getState())
    downloadFile(JSON.stringify(payload, null, 2), 'cozy-room.json', 'application/json')
    notify('Проект сохранён в JSON', 'success')
  }

  const handleFile = async (file: File) => {
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (importSnapshot(data)) notify('Проект загружен', 'success')
      else notify('Файл не похож на проект комнаты', 'warn')
    } catch {
      notify('Не удалось прочитать JSON', 'warn')
    }
  }

  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center gap-2 border-b border-white/[0.06] bg-shell-900/85 px-3 backdrop-blur-xl">
      <button
        type="button"
        onClick={() => setLeftOpen(true)}
        className="icon-btn lg:hidden"
        aria-label="Открыть каталог"
      >
        <Menu size={15} />
      </button>

      <div className="flex items-center gap-2.5">
        <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-ember-300/30 via-ember-500/15 to-transparent ring-1 ring-ember-300/25">
          <span className="absolute h-2.5 w-2.5 rounded-full bg-ember-300 shadow-[0_0_16px_4px_rgba(229,171,110,0.45)]" />
          <span className="absolute bottom-1.5 h-3 w-4 rounded-t-[3px] border-x border-t border-ember-300/40" />
        </span>
        <span className="leading-tight">
          <span className="block font-display text-[15px] tracking-wide text-cream-50">Cozy Room</span>
          <span className="block text-[9px] uppercase tracking-[0.18em] text-muted">3D room builder</span>
        </span>
      </div>

      <div className="mx-1 hidden h-8 w-px bg-white/10 sm:block" />

      <PresetMenu />

      <div className="ml-1 flex items-center gap-1">
        <button type="button" className="icon-btn" title="Отменить (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
          <Undo2 size={14} />
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Повторить (Ctrl+Shift+Z)"
          onClick={redo}
          disabled={!canRedo}
        >
          <Redo2 size={14} />
        </button>
        <button type="button" className="icon-btn" title="Сбросить камеру" onClick={resetCamera}>
          <RotateCcw size={14} />
        </button>
        <button
          type="button"
          className={`icon-btn ${gridVisible ? 'border-ember-400/50 text-ember-300' : ''}`}
          title="Сетка пола (G)"
          onClick={toggleGrid}
        >
          <Grid3x3 size={14} />
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" className="ghost-btn hidden md:inline-flex" onClick={() => fileRef.current?.click()}>
          <FolderOpen size={14} />
          <span className="hidden xl:inline">Открыть</span>
        </button>
        <button type="button" className="ghost-btn hidden md:inline-flex" onClick={saveProject}>
          <Save size={14} />
          <span className="hidden xl:inline">Сохранить</span>
        </button>
        <button type="button" className="primary-btn" onClick={requestScreenshot} title="Скачать PNG сцены">
          <ImageDown size={14} />
          <span className="hidden sm:inline">Скачать PNG</span>
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Справка"
          onClick={() => setHelpOpen(true)}
        >
          <HelpCircle size={15} />
        </button>
        <button
          type="button"
          onClick={() => setRightOpen(true)}
          className="icon-btn lg:hidden"
          aria-label="Открыть инспектор"
        >
          <SlidersHorizontal size={15} />
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void handleFile(file)
          event.target.value = ''
        }}
      />
    </header>
  )
}
