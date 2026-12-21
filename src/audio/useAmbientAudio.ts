import { useEffect } from 'react'
import { useRoomStore } from '../store/useRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { audioEngine } from './audioEngine'

/**
 * Keeps the room ambience in sync with the scene: the fireplace crackles while
 * its light is on, the cauldron bubbles while it is placed.
 */
export function useAmbientAudio() {
  const hasFireplace = useRoomStore((state) =>
    state.objects.some((object) => object.type === 'fireplace'),
  )
  const fireplaceLit = useRoomStore((state) => state.lighting.fireplaceLight)
  const hasCauldron = useRoomStore((state) =>
    state.objects.some((object) => object.type === 'cauldron'),
  )

  const soundsOn = useSettingsStore((state) => state.soundsOn)

  useEffect(() => {
    audioEngine.setSceneObjects({
      fireplace: hasFireplace && fireplaceLit && soundsOn,
      cauldron: hasCauldron && soundsOn,
    })
  }, [hasFireplace, fireplaceLit, hasCauldron, soundsOn])

  // Keep the global ambience switches in sync.
  const soundsVolume = useSettingsStore((state) => state.soundsVolume)
  useEffect(() => {
    audioEngine.setSounds(soundsOn, soundsVolume)
  }, [soundsOn, soundsVolume])

  // Global mute from the top bar.
  const muted = useSettingsStore((state) => state.muted)
  useEffect(() => {
    audioEngine.setMuted(muted)
  }, [muted])

  // Stop everything when the tab is hidden / the app unmounts.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) audioEngine.suspend()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      audioEngine.suspend()
    }
  }, [])
}
