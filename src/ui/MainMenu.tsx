import { useEffect, useState } from 'react'
import { Play, Settings as SettingsIcon, Sparkles } from 'lucide-react'
import { persistSettings, useSettingsStore } from '../store/useSettingsStore'
import { audioEngine } from '../audio/audioEngine'
import { useT } from '../i18n'
import { HOMI_COLORS, HomiWordmark } from './HomiLogo'
import { AboutModal } from './AboutModal'
import { SettingsModal } from './SettingsModal'

/** Notice id for the "your photo is compressed" hint. */
export const PHOTO_NOTICE_ID = 'photo-compress'

/** How long the static splash plaque stays before the main screen. */
const SPLASH_MS = 1200

/**
 * Start screen: a short, static splash plaque, then the main menu.
 * No falling / levelling / pinning physics — only a gentle fade-in.
 */
export function MainMenu() {
  const menuOpen = useSettingsStore((state) => state.menuOpen)
  const setMenuOpen = useSettingsStore((state) => state.setMenuOpen)
  const [phase, setPhase] = useState<'splash' | 'menu'>('splash')

  useEffect(() => {
    if (!menuOpen) return
    setPhase('splash')
    const timer = window.setTimeout(() => setPhase('menu'), SPLASH_MS)
    return () => window.clearTimeout(timer)
  }, [menuOpen])

  if (!menuOpen) return null

  if (phase === 'splash') {
    return (
      <div className="homi-fade absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-shell-950/95 backdrop-blur-sm">
        <BackdropGlow />
        <HomiWordmark size={300} className="h-auto w-[300px] max-w-[80vw] drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]" />
        <p className="mt-6 text-[10px] uppercase tracking-[0.28em] text-cream-100/70">
          Homi 3D Room Builder
        </p>
      </div>
    )
  }

  return <MainScreen onClose={() => setMenuOpen(false)} />
}

function BackdropGlow() {
  return (
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.16]"
      style={{
        background:
          'radial-gradient(60% 50% at 50% 35%, rgba(229,171,110,0.35), transparent 70%), radial-gradient(40% 40% at 80% 80%, rgba(126,31,43,0.25), transparent 70%)',
      }}
    />
  )
}

function MainScreen({ onClose }: { onClose: () => void }) {
  const t = useT()
  const musicOn = useSettingsStore((state) => state.musicOn)
  const musicVolume = useSettingsStore((state) => state.musicVolume)
  const photoNoticeDismissed = useSettingsStore(
    (state) => state.dismissedNotices[PHOTO_NOTICE_ID] === true,
  )
  const setNoticeDismissed = useSettingsStore((state) => state.setNoticeDismissed)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)

  const start = () => {
    // A user gesture — safe to start the ambient audio here.
    audioEngine.ensureRunning()
    if (musicOn) audioEngine.setMusic(true, musicVolume)
    onClose()
  }

  return (
    <div className="homi-fade absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-shell-950/95 backdrop-blur-sm">
      <BackdropGlow />

      <div className="relative flex flex-col items-center gap-6">
        <div className="relative">
          <HomiWordmark size={280} className="h-auto w-[280px] max-w-[78vw] drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]" />
          {/* static pin in the corner — it never animates */}
          <span className="homi-pin absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#9B2634] to-[#7E1F2B] ring-2 ring-white/25">
            <span className="h-2.5 w-2.5 rounded-full bg-white/85 shadow-inner" />
          </span>
        </div>

        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-cream-100/70">
          <Sparkles size={12} className="text-ember-300" />
          <span>{t('app.fullName')}</span>
        </div>

        <div className="mt-1 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={start}
            className="group flex items-center gap-2.5 rounded-2xl border border-ember-300/35 bg-gradient-to-b from-ember-300/25 to-ember-500/10 px-7 py-3.5 font-display text-[17px] tracking-wide text-cream-50 shadow-[0_10px_30px_rgba(229,171,110,0.18)] transition hover:border-ember-300/60 hover:from-ember-300/35 active:translate-y-px"
          >
            <Play size={16} className="text-ember-300 transition group-hover:scale-110" />
            {t('menu.moyHomi')}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-2.5 text-[13px] text-cream-100/85 transition hover:border-white/20 hover:text-cream-50"
          >
            <SettingsIcon size={14} className="text-muted" />
            {t('menu.settings')}
          </button>
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="text-[11px] text-muted transition hover:text-cream-100"
          >
            {t('menu.about')}
          </button>
        </div>
      </div>

      {!photoNoticeDismissed && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center pb-5">
          <div className="mx-4 flex max-w-[520px] items-start gap-2.5 rounded-2xl border border-white/[0.07] bg-shell-900/70 px-3.5 py-2.5 backdrop-blur">
            <span
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
              style={{ background: HOMI_COLORS.bow }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] leading-snug text-cream-100/75">{t('menu.photoNotice')}</p>
              <label className="mt-1.5 flex cursor-pointer items-center gap-2 text-[10px] text-muted transition hover:text-cream-100">
                <input
                  type="checkbox"
                  checked={photoNoticeDismissed}
                  onChange={(event) => {
                    setNoticeDismissed(PHOTO_NOTICE_ID, event.target.checked)
                    persistSettings(useSettingsStore.getState())
                  }}
                  className="h-3 w-3 accent-[#e5ab6e]"
                />
                {t('menu.hideNotice')}
              </label>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={start}
        className="absolute bottom-5 right-6 text-[11px] text-muted transition hover:text-cream-100"
      >
        {t('splash.start')} →
      </button>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
    </div>
  )
}
