import { create } from 'zustand'
import { getHomiApi } from '../lib/electron'

export type Language = 'ru' | 'en'

export interface SettingsStore {
  /** UI language. Only Russian and English are shipped. */
  language: Language
  setLanguage: (language: Language) => void

  /** Background music (procedural ambient loop). */
  musicOn: boolean
  musicVolume: number
  setMusicOn: (on: boolean) => void
  setMusicVolume: (volume: number) => void

  /** Ambient object sounds: fireplace crackle, cauldron bubbling. */
  soundsOn: boolean
  soundsVolume: number
  setSoundsOn: (on: boolean) => void
  setSoundsVolume: (volume: number) => void

  /** Main menu overlay (logo, "Мой Homi", settings). */
  menuOpen: boolean
  setMenuOpen: (open: boolean) => void

  /** One global mute for music + room sounds (top-bar button). */
  muted: boolean
  setMuted: (muted: boolean) => void

  /** Reserved for future optional notices. */
  dismissedNotices: Record<string, boolean>
  setNoticeDismissed: (id: string, dismissed: boolean) => void

  /** Splash animation already seen in this session. */
  splashDone: boolean
  setSplashDone: (done: boolean) => void
}

function settingsPatch(value: Record<string, unknown>): Partial<SettingsStore> {
  const patch: Partial<SettingsStore> = {}
  if (value.language === 'en' || value.language === 'ru') patch.language = value.language
  if (typeof value.musicOn === 'boolean') patch.musicOn = value.musicOn
  if (typeof value.musicVolume === 'number' && Number.isFinite(value.musicVolume)) {
    patch.musicVolume = Math.max(0, Math.min(1, value.musicVolume))
  }
  if (typeof value.soundsOn === 'boolean') patch.soundsOn = value.soundsOn
  if (typeof value.soundsVolume === 'number' && Number.isFinite(value.soundsVolume)) {
    patch.soundsVolume = Math.max(0, Math.min(1, value.soundsVolume))
  }
  if (typeof value.muted === 'boolean') patch.muted = value.muted
  if (value.dismissedNotices && typeof value.dismissedNotices === 'object' && !Array.isArray(value.dismissedNotices)) {
    patch.dismissedNotices = value.dismissedNotices as Record<string, boolean>
  }
  return patch
}

export const useSettingsStore = create<SettingsStore>()((set) => ({
  language: 'ru',
  setLanguage: (language) => set({ language }),

  musicOn: false,
  musicVolume: 0.5,
  setMusicOn: (musicOn) => set({ musicOn }),
  setMusicVolume: (musicVolume) => set({ musicVolume }),

  soundsOn: true,
  soundsVolume: 0.6,
  setSoundsOn: (soundsOn) => set({ soundsOn }),
  setSoundsVolume: (soundsVolume) => set({ soundsVolume }),

  menuOpen: true,
  setMenuOpen: (menuOpen) => set({ menuOpen }),

  splashDone: false,
  setSplashDone: (splashDone) => set({ splashDone }),

  muted: false,
  setMuted: (muted) => set({ muted }),

  dismissedNotices: {},
  setNoticeDismissed: (id, dismissed) =>
    set((state) => ({ dismissedNotices: { ...state.dismissedNotices, [id]: dismissed } })),
}))

/** Hydrate settings from the Electron profile; Vite keeps them in memory. */
export async function hydrateSettings(): Promise<void> {
  const api = getHomiApi()
  if (!api) return
  try {
    const result = await api.settings.load()
    if (result.ok) useSettingsStore.setState(settingsPatch(result.settings))
  } catch {
    // A missing or damaged optional settings file must not prevent startup.
  }
}

/** Persist settings through Electron IPC, never through browser storage. */
export function persistSettings(state: SettingsStore) {
  const api = getHomiApi()
  if (!api) return
  void api.settings
    .save({
      language: state.language,
      musicOn: state.musicOn,
      musicVolume: state.musicVolume,
      soundsOn: state.soundsOn,
      soundsVolume: state.soundsVolume,
      muted: state.muted,
      dismissedNotices: state.dismissedNotices,
    })
    .catch(() => {
      // Settings are optional; a read-only profile should not crash the editor.
    })
}
