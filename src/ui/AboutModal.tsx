import { X } from 'lucide-react'
import { useSettingsStore } from '../store/useSettingsStore'
import { useT } from '../i18n'
import { HOMI_COLORS, HomiWordmark } from './HomiLogo'

const APP_VERSION = '1.3.0'

/** «О программе» — the product name, version and logo. */
export function AboutModal({ onClose }: { onClose: () => void }) {
  const t = useT()
  const language = useSettingsStore((state) => state.language)

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('menu.about')}
      onClick={onClose}
    >
      <div
        className="homi-panel relative w-full max-w-[380px] rounded-3xl border border-white/10 bg-shell-900/95 p-6 text-center shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex justify-center">
          <HomiWordmark size={230} className="h-auto w-[230px] max-w-full" />
        </div>
        <p className="font-display text-[15px] text-cream-50">Homi 3D Room Builder</p>
        <p className="mt-1 text-[11px] text-muted">{language === 'en' ? `Version ${APP_VERSION}` : `Версия ${APP_VERSION}`}</p>

        <div className="mt-4 space-y-1 text-[10.5px] leading-relaxed text-muted">
          <p>{language === 'en' ? 'A cosy 3D room builder.' : 'Уютный 3D-конструктор комнаты.'}</p>
          <p>
            {language === 'en'
              ? 'Paintings, fireplaces, cauldrons, music and ambience — no plugins required.'
              : 'Картины, камин, котёл, музыка и звуки комнаты — без внешних зависимостей.'}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: HOMI_COLORS.bow }} />
          <span className="text-[10px] uppercase tracking-[0.2em] text-cream-100/60">Homi</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl border border-ember-300/35 bg-ember-300/15 py-2.5 text-[13px] text-cream-50 transition hover:bg-ember-300/25"
        >
          {t('settings.close')}
        </button>
        <button type="button" onClick={onClose} className="icon-btn absolute right-3 top-3" aria-label={t('settings.close')}>
          <X size={15} />
        </button>
      </div>
    </div>
  )
}
