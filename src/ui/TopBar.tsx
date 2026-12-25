import {
  Check,
  ChevronDown,
  FolderOpen,
  Grid3x3,
  HelpCircle,
  Home,
  ImageDown,
  Library,
  Menu,
  Redo2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { presetById, roomPresets } from '../data/presets'
import { serializeRoom, useRoomStore } from '../store/useRoomStore'
import { validateRoomImport } from '../lib/roomImport'
import { useSettingsStore } from '../store/useSettingsStore'
import { useUIStore } from '../store/useUIStore'
import { audioEngine } from '../audio/audioEngine'
import { persistSettings } from '../store/useSettingsStore'
import { presetName, useT } from '../i18n'
import { resetCamera } from '../three/CameraRig'
import { getHomiApi, responseError } from '../lib/electron'
import { defaultRoomName, saveRoomToLibrary } from '../lib/roomLibrary'
import { captureSceneThumbnail } from '../lib/sceneCapture'
import { HomiWordmark } from './HomiLogo'
import { SettingsModal } from './SettingsModal'

function downloadUrl(url: string, filename: string, revokeObjectUrl = false) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  // Revoking the object URL synchronously aborts the download in
  // Chromium/Electron, so keep it alive for a moment.
  window.setTimeout(() => {
    link.remove()
    if (revokeObjectUrl) URL.revokeObjectURL(url)
  }, 1500)
}

function downloadFile(content: string, filename: string, type: string) {
  try {
    const blob = new Blob([content], { type })
    downloadUrl(URL.createObjectURL(blob), filename, true)
  } catch (error) {
    useUIStore.getState().notify(`Не удалось сохранить файл: ${String(error)}`, 'warn')
  }
}

function downloadDataUrl(dataUrl: string, filename: string) {
  try {
    downloadUrl(dataUrl, filename)
  } catch (error) {
    useUIStore.getState().notify(`Не удалось сохранить файл: ${String(error)}`, 'warn')
  }
}

function PresetMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const presetId = useRoomStore((state) => state.presetId)
  const loadPreset = useRoomStore((state) => state.loadPreset)
  const clearRoom = useRoomStore((state) => state.clearRoom)
  const notify = useUIStore((state) => state.notify)
  const language = useSettingsStore((state) => state.language)
  const t = useT()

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
        <span className="hidden text-[10px] uppercase tracking-[0.12em] text-muted sm:inline">
          {t('topbar.room')}
        </span>
        <span className="max-w-[120px] truncate text-[11px] text-cream-100">
          {current ? presetName(language, current.id, current.name) : language === 'en' ? 'My room' : 'Своя комната'}
        </span>
        <ChevronDown size={13} className={`text-muted transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-[300px] animate-fade-up rounded-2xl border border-white/[0.08] bg-shell-850/98 p-1.5 shadow-panel backdrop-blur-xl">
          <p className="px-2.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
            {language === 'en' ? 'Ready-made rooms' : 'Готовые комнаты'}
          </p>
          {roomPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                loadPreset(preset.id)
                resetCamera()
                setOpen(false)
                notify(
                  language === 'en'
                    ? `Template "${presetName(language, preset.id, preset.name)}" loaded`
                    : `Загружен шаблон «${preset.name}»`,
                  'success',
                )
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-white/[0.05]"
            >
              <span
                className="h-10 w-14 shrink-0 rounded-md ring-1 ring-white/10"
                style={{ background: gradientOf(preset.id) }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11.5px] text-cream-100">
                  {presetName(language, preset.id, preset.name)}
                </span>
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
              notify(language === 'en' ? 'Room cleared' : 'Комната очищена')
            }}
            className="w-full rounded-lg px-2.5 py-2 text-left text-[11px] text-muted transition hover:bg-white/[0.05] hover:text-cream-100"
          >
            {t('topbar.clearRoom')}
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
  const setSavedRoomsOpen = useUIStore((state) => state.setSavedRoomsOpen)
  const setLeftOpen = useUIStore((state) => state.setLeftOpen)
  const setRightOpen = useUIStore((state) => state.setRightOpen)
  const notify = useUIStore((state) => state.notify)
  const fileRef = useRef<HTMLInputElement>(null)
  const t = useT()
  const language = useSettingsStore((state) => state.language)
  const setMenuOpen = useSettingsStore((state) => state.setMenuOpen)
  const muted = useSettingsStore((state) => state.muted)
  const setMuted = useSettingsStore((state) => state.setMuted)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [savingProject, setSavingProject] = useState(false)

  const saveProject = async () => {
    if (savingProject) return
    const api = getHomiApi()
    if (!api) {
      // Browser mode is only a UI debugging fallback. Keep ordinary downloads
      // there, while Electron always uses the shared rooms:saveProject path.
      const state = useRoomStore.getState()
      const fileName = state.currentRoomName || defaultRoomName()
      const content = JSON.stringify(serializeRoom(state), null, 2)
      downloadFile(content, `${fileName}.json`, 'application/json')
      const thumbnail = captureSceneThumbnail()
      if (thumbnail) downloadDataUrl(thumbnail, `${fileName}.png`)
      state.setCurrentRoomName(fileName)
      notify(language === 'en' ? 'Room saved' : 'Комната сохранена', 'success')
      return
    }
    setSavingProject(true)
    try {
      await saveRoomToLibrary()
      notify(language === 'en' ? 'Room saved' : 'Комната сохранена', 'success')
    } catch (error) {
      notify(`Не удалось сохранить проект: ${String(error)}`, 'warn')
    } finally {
      setSavingProject(false)
    }
  }

  const handleData = (data: unknown) => {
    if (importSnapshot(data)) {
      notify(language === 'en' ? 'Project loaded' : 'Проект загружен', 'success')
      return
    }
    // importSnapshot is atomic; show the precise validation reason without
    // changing the current scene when the file is rejected.
    const validation = validateRoomImport(data)
    const detail = validation.ok ? 'The scene could not be applied' : validation.error
    notify(
      language === 'en' ? `Project was not imported: ${detail}` : `Проект не загружен: ${detail}`,
      'warn',
    )
  }

  const handleFile = async (file: File) => {
    try {
      const text = await file.text()
      handleData(JSON.parse(text) as unknown)
    } catch (error) {
      const detail = error instanceof SyntaxError ? 'Invalid JSON syntax' : 'Could not read the JSON file'
      notify(
        language === 'en' ? `Could not import project: ${detail}` : `Не удалось импортировать проект: ${detail}`,
        'warn',
      )
    }
  }

  const openProject = async () => {
    const api = getHomiApi()
    if (!api) {
      fileRef.current?.click()
      return
    }
    try {
      const result = await api.files.importRoom()
      if (!result.ok) {
        notify(`Не удалось открыть проект: ${responseError(result, 'unknown error')}`, 'warn')
      } else if (!result.canceled) {
        handleData(result.data)
      }
    } catch (error) {
      notify(`Не удалось открыть проект: ${String(error)}`, 'warn')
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

      {/* Transparent wordmark only — no plaque, no duplicated text label. */}
      <HomiWordmark
        size={104}
        showPlaque={false}
        className="shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
      />

      <div className="mx-1 hidden h-8 w-px bg-white/10 sm:block" />

      <PresetMenu />

      <div className="ml-1 flex items-center gap-1">
        <button type="button" className="icon-btn" title={t('topbar.undo')} onClick={undo} disabled={!canUndo}>
          <Undo2 size={14} />
        </button>
        <button
          type="button"
          className="icon-btn"
          title={t('topbar.redo')}
          onClick={redo}
          disabled={!canRedo}
        >
          <Redo2 size={14} />
        </button>
        <button type="button" className="icon-btn" title={t('topbar.camera')} onClick={resetCamera}>
          <RotateCcw size={14} />
        </button>
        <button
          type="button"
          className={`icon-btn ${gridVisible ? 'border-ember-400/50 text-ember-300' : ''}`}
          title={t('topbar.grid')}
          onClick={toggleGrid}
        >
          <Grid3x3 size={14} />
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          className="icon-btn"
          title={language === 'en' ? 'Saved rooms' : 'Сохранённые комнаты'}
          onClick={() => setSavedRoomsOpen(true)}
        >
          <Library size={15} />
        </button>
        <button
          type="button"
          className="icon-btn"
          title={t('menu.moyHomi')}
          onClick={() => setMenuOpen(true)}
        >
          <Home size={15} />
        </button>
        <button
          type="button"
          className={`icon-btn ${muted ? 'text-muted/70' : ''}`}
          title={muted ? t('topbar.unmute') : t('topbar.mute')}
          onClick={() => {
            audioEngine.ensureRunning()
            setMuted(!muted)
            audioEngine.setMuted(!muted)
            persistSettings(useSettingsStore.getState())
          }}
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
        <button
          type="button"
          className="icon-btn"
          title={t('menu.settings')}
          onClick={() => setSettingsOpen(true)}
        >
          <SlidersHorizontal size={15} />
        </button>
        <button type="button" className="ghost-btn hidden md:inline-flex" onClick={() => void openProject()}>
          <FolderOpen size={14} />
          <span className="hidden xl:inline">{t('topbar.open')}</span>
        </button>
        <button
          type="button"
          className="ghost-btn hidden md:inline-flex"
          onClick={() => void saveProject()}
          disabled={savingProject}
        >
          <Save size={14} />
          <span className="hidden xl:inline">{t('topbar.save')}</span>
        </button>
        <button type="button" className="primary-btn" onClick={requestScreenshot} title={t('topbar.png')}>
          <ImageDown size={14} />
          <span className="hidden sm:inline">{t('topbar.png')}</span>
        </button>
        <button
          type="button"
          className="icon-btn"
          title={t('topbar.help')}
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

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </header>
  )
}
