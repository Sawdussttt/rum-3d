import { create } from 'zustand'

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

  /** "Don't ask again" flags, keyed by notice id (e.g. `photo-compress`). */
  dismissedNotices: Record<string, boolean>
  setNoticeDismissed: (id: string, dismissed: boolean) => void

  /** Splash animation already seen in this session. */
  splashDone: boolean
  setSplashDone: (done: boolean) => void
}

const STORAGE_KEY = 'homi-settings'

function loadInitial(): Partial<SettingsStore> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return {
      language: parsed.language === 'en' ? 'en' : 'ru',
      musicOn: typeof parsed.musicOn === 'boolean' ? parsed.musicOn : false,
      musicVolume: typeof parsed.musicVolume === 'number' ? parsed.musicVolume : 0.5,
      soundsOn: typeof parsed.soundsOn === 'boolean' ? parsed.soundsOn : true,
      soundsVolume: typeof parsed.soundsVolume === 'number' ? parsed.soundsVolume : 0.6,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
      dismissedNotices:
        parsed.dismissedNotices && typeof parsed.dismissedNotices === 'object'
          ? (parsed.dismissedNotices as Record<string, boolean>)
          : {},
    }
  } catch {
    return {}
  }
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

  ...loadInitial(),
}))

/** Persist the settings that should survive a restart. */
export function persistSettings(state: SettingsStore) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        language: state.language,
        musicOn: state.musicOn,
        musicVolume: state.musicVolume,
        soundsOn: state.soundsOn,
        soundsVolume: state.soundsVolume,
        muted: state.muted,
        dismissedNotices: state.dismissedNotices,
      }),
    )
  } catch {
    /* storage is optional — ignore quota / privacy-mode errors */
  }
}
