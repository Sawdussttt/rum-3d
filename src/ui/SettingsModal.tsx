import { X, Volume2, Music, Flame } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useSettingsStore, persistSettings, type SettingsStore } from '../store/useSettingsStore'
import { audioEngine } from '../audio/audioEngine'
import { useT } from '../i18n'

/**
 * Settings panel: language (RU/EN), background music and room ambience.
 *
 * Rendered through a portal into `<body>`: the header that hosts the trigger
 * uses `backdrop-blur`, which makes it the containing block for `position:
 * fixed` descendants — without the portal the dialog would be sized to the
 * 64 px header and clipped at the top.
 */
export function SettingsModal({ onClose }: { onClose: () => void }) {
  const t = useT()
  const language = useSettingsStore((state) => state.language)
  const musicOn = useSettingsStore((state) => state.musicOn)
  const musicVolume = useSettingsStore((state) => state.musicVolume)
  const soundsOn = useSettingsStore((state) => state.soundsOn)
  const soundsVolume = useSettingsStore((state) => state.soundsVolume)
  const muted = useSettingsStore((state) => state.muted)

  const commit = (patch: Partial<SettingsStore>) => {
    useSettingsStore.setState(patch)
    persistSettings(useSettingsStore.getState())
  }

  const changeMusic = (on: boolean) => {
    audioEngine.ensureRunning()
    commit({ musicOn: on })
    audioEngine.setMusic(on, musicVolume)
  }
  const changeMusicVolume = (value: number) => {
    commit({ musicVolume: value })
    audioEngine.ensureRunning()
    audioEngine.setMusicVolume(value)
  }
  const changeSounds = (on: boolean) => {
    audioEngine.ensureRunning()
    commit({ soundsOn: on })
    audioEngine.setSounds(on, soundsVolume)
  }
  const changeSoundsVolume = (value: number) => {
    commit({ soundsVolume: value })
    audioEngine.ensureRunning()
    audioEngine.setSoundsVolume(value)
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('settings.title')}
      onClick={onClose}
    >
      <div
        className="homi-panel homi-modal w-full max-w-[420px] rounded-3xl border border-white/10 bg-shell-900/95 shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="homi-modal-head flex items-center justify-between gap-3">
          <h2 className="font-display text-[19px] text-cream-50">{t('settings.title')}</h2>
          <button type="button" onClick={onClose} className="icon-btn" aria-label={t('settings.close')}>
            <X size={15} />
          </button>
        </div>

        {/* Only this region scrolls, so the «Закрыть» footer never leaves the viewport. */}
        <div className="homi-modal-body scroll-thin min-h-0 flex-1 overflow-y-auto pr-1">
          <Section title={t('settings.audio')}>
            <Toggle
              checked={!muted}
              onChange={(on) => {
                audioEngine.ensureRunning()
                commit({ muted: !on })
                audioEngine.setMuted(!on)
              }}
              label={muted ? t('settings.muted') : t('settings.soundOn')}
            />
          </Section>

          <Section title={t('settings.language')}>
            <div className="grid grid-cols-2 gap-2">
              {(['ru', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => commit({ language: code })}
                  className={`rounded-xl border px-3 py-2.5 text-[13px] transition ${
                    language === code
                      ? 'border-ember-300/50 bg-ember-300/15 text-cream-50'
                      : 'border-white/10 bg-white/[0.03] text-muted hover:border-white/20'
                  }`}
                >
                  {code === 'ru' ? t('settings.russian') : t('settings.english')}
                </button>
              ))}
            </div>
          </Section>

          <Section title={t('settings.music')} icon={<Music size={13} className="text-ember-300" />}>
            <Toggle checked={musicOn} onChange={changeMusic} label={musicOn ? t('common.on') : t('common.off')} />
            <p className="mt-2 text-[11px] leading-relaxed text-muted/80">{t('settings.musicHint')}</p>
            <Slider
              value={musicVolume}
              onChange={changeMusicVolume}
              label={t('settings.musicVolume')}
              disabled={!musicOn}
            />
          </Section>

          <Section title={t('settings.sounds')} icon={<Flame size={13} className="text-ember-300" />}>
            <Toggle checked={soundsOn} onChange={changeSounds} label={soundsOn ? t('common.on') : t('common.off')} />
            <p className="mt-2 text-[11px] leading-relaxed text-muted/80">{t('settings.soundsHint')}</p>
            <Slider
              value={soundsVolume}
              onChange={changeSoundsVolume}
              label={t('settings.soundsVolume')}
              disabled={!soundsOn}
            />
          </Section>
        </div>

        <div className="homi-modal-foot">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-ember-300/35 bg-ember-300/15 py-2.5 text-[13px] text-cream-50 transition hover:bg-ember-300/25"
          >
            {t('settings.close')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="mb-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5">
      <div className="mb-2.5 flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-cream-100/80">
        {icon}
        {title}
      </div>
      {children}
    </section>
  )
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] text-cream-100"
    >
      <span>{label}</span>
      <span
        className={`relative h-5 w-9 rounded-full transition ${checked ? 'bg-ember-300/70' : 'bg-white/10'}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-cream-50 shadow transition-all ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  )
}

function Slider({
  value,
  onChange,
  label,
  disabled,
}: {
  value: number
  onChange: (value: number) => void
  label: string
  disabled?: boolean
}) {
  return (
    <label className={`mt-3 block ${disabled ? 'opacity-40' : ''}`}>
      <span className="mb-1 flex items-center justify-between text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <Volume2 size={12} />
          {label}
        </span>
        <span>{Math.round(value * 100)}%</span>
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="homi-range w-full"
      />
    </label>
  )
}
