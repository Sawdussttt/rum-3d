import { useEffect, useState } from 'react'
import { Play, Settings as SettingsIcon, Sparkles } from 'lucide-react'
import { useSettingsStore } from '../store/useSettingsStore'
import { audioEngine } from '../audio/audioEngine'
import { useT } from '../i18n'
import { HomiWordmark, Bow, HOMI_COLORS } from './HomiLogo'
import { AboutModal } from './AboutModal'
import { SettingsModal } from './SettingsModal'

/**
 * Main menu / splash: the cocoa plaque tilts, settles, gets pinned by a
 * burgundy pin, then shows «Мой Homi» (start) and «Настройки».
 */
export function MainMenu() {
  const t = useT()
  const menuOpen = useSettingsStore((state) => state.menuOpen)
  const setMenuOpen = useSettingsStore((state) => state.setMenuOpen)
  const splashDone = useSettingsStore((state) => state.splashDone)
  const setSplashDone = useSettingsStore((state) => state.setSplashDone)
  const musicOn = useSettingsStore((state) => state.musicOn)
  const musicVolume = useSettingsStore((state) => state.musicVolume)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [pinned, setPinned] = useState(false)

  // Plaque animation runs once per mount.
  useEffect(() => {
    if (!splashDone) {
      const timer = window.setTimeout(() => {
        setPinned(true)
      }, 1500)
      return () => window.clearTimeout(timer)
    }
    setPinned(true)
  }, [splashDone])

  useEffect(() => {
    if (!pinned) return
    const timer = window.setTimeout(() => setSplashDone(true), 700)
    return () => window.clearTimeout(timer)
  }, [pinned, setSplashDone])

  if (!menuOpen) return null

  const start = () => {
    // A user gesture — safe to start the ambient audio here.
    audioEngine.ensureRunning()
    if (musicOn) audioEngine.setMusic(true, musicVolume)
    setMenuOpen(false)
  }

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-shell-950/95 backdrop-blur-sm">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 35%, rgba(229,171,110,0.35), transparent 70%), radial-gradient(40% 40% at 80% 80%, rgba(126,31,43,0.25), transparent 70%)',
        }}
      />

      <div className={`relative flex flex-col items-center gap-7 ${pinned ? 'homi-settled' : 'homi-tilting'}`}>
        <div className="relative">
          <HomiWordmark size={300} className="h-auto w-[300px] max-w-[80vw] drop-shadow-[0_18px_40px_rgba(0,0,0,0.6)]" />
          {pinned && (
            <span className="homi-pin absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#9B2634] to-[#7E1F2B] shadow-[0_6px_18px_rgba(126,31,43,0.55)] ring-2 ring-white/25">
              <span className="h-2.5 w-2.5 rounded-full bg-white/85 shadow-inner" />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-cream-100/70">
          <Sparkles size={12} className="text-ember-300" />
          <span>{t('app.fullName')}</span>
        </div>

        <div className="mt-2 flex flex-col items-center gap-2.5">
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

        <div className="mt-4 flex items-center gap-1.5 text-[10px] text-muted/80">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: HOMI_COLORS.bow }} />
          <span>{t('artwork.hint')}</span>
        </div>
      </div>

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

/** Small decorative bow used by the settings header. */
export function MenuBow() {
  return <Bow x={0} y={0} scale={0.8} />
}
