/**
 * Procedural audio — no external files, everything is synthesised with the
 * Web Audio API (the app must stay fully offline).
 *
 *   • music():  a slow, warm ambient loop (soft pad + sparse melody)
 *   • fireplace(): filtered noise + random crackle pops
 *   • cauldron(): low bubbling (detuned oscillators + noise)
 *
 * Browsers require a user gesture before audio can start, so `ensureRunning`
 * is only called from the settings / main-menu buttons.
 */

type AudioContextConstructor = typeof AudioContext

function getContextClass(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext ?? null
}

class AudioEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicBus: GainNode | null = null
  private soundsBus: GainNode | null = null

  private musicTimer: number | null = null
  private musicOn = false
  private musicVolume = 0.5

  private soundsOn = true
  private soundsVolume = 0.6

  private fireplaceNodes: { stop: () => void } | null = null
  private cauldronNodes: { stop: () => void } | null = null

  /** Create (or resume) the context. Must be triggered by a user gesture. */
  ensureRunning() {
    const Ctor = getContextClass()
    if (!Ctor) return false
    if (!this.ctx) {
      try {
        this.ctx = new Ctor()
        this.master = this.ctx.createGain()
        this.master.gain.value = 0.9
        this.master.connect(this.ctx.destination)

        this.musicBus = this.ctx.createGain()
        this.musicBus.gain.value = this.musicOn ? this.musicVolume : 0
        this.musicBus.connect(this.master)

        this.soundsBus = this.ctx.createGain()
        this.soundsBus.gain.value = this.soundsOn ? this.soundsVolume : 0
        this.soundsBus.connect(this.master)
      } catch {
        return false
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return true
  }

  // ---------------------------------------------------------------- music ---

  setMusic(on: boolean, volume = this.musicVolume) {
    this.musicOn = on
    this.musicVolume = volume
    if (!this.ctx || !this.musicBus) return
    if (!on) {
      this.stopMusicLoop()
      this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4)
      return
    }
    this.musicBus.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.4)
    this.startMusicLoop()
  }

  setMusicVolume(volume: number) {
    this.musicVolume = volume
    if (this.ctx && this.musicBus && this.musicOn) {
      this.musicBus.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.15)
    }
  }

  /** Chord loop: C – Am – F – G, two bars each, soft triangle pads. */
  private startMusicLoop() {
    if (!this.ctx || !this.musicBus || this.musicTimer !== null) return
    const chords: number[][] = [
      [261.63, 329.63, 392.0, 523.25], // C
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
      [196.0, 246.94, 293.66, 392.0], // G
    ]
    let bar = 0
    const barLength = 2.4

    const playBar = () => {
      if (!this.ctx || !this.musicBus) return
      const now = this.ctx.currentTime + 0.05
      const chord = chords[bar % chords.length]
      // pad
      chord.forEach((freq, index) => {
        this.tone(freq, now, barLength * 1.05, {
          type: index % 2 === 0 ? 'triangle' : 'sine',
          gain: 0.055 / (index * 0.35 + 1),
          attack: 0.6,
          detune: index === 0 ? 0 : (index - 1.5) * 4,
        })
      })
      // sparse melody on top
      const melody = [chord[2], chord[3], chord[1], chord[2], chord[3], chord[2]]
      melody.forEach((freq, index) => {
        const at = now + index * (barLength / melody.length)
        this.tone(freq * 2, at, 0.9, { type: 'sine', gain: 0.028, attack: 0.05 })
      })
      bar += 1
    }

    playBar()
    this.musicTimer = window.setInterval(playBar, barLength * 1000)
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer)
      this.musicTimer = null
    }
  }

  private tone(
    freq: number,
    at: number,
    duration: number,
    options: { type: OscillatorType; gain: number; attack: number; detune?: number },
  ) {
    if (!this.ctx || !this.musicBus) return
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = options.type
    osc.frequency.value = freq
    if (options.detune) osc.detune.value = options.detune
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.linearRampToValueAtTime(options.gain, at + options.attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    osc.connect(gain)
    gain.connect(this.musicBus)
    osc.start(at)
    osc.stop(at + duration + 0.1)
  }

  // --------------------------------------------------------------- sounds ---

  setSounds(on: boolean, volume = this.soundsVolume) {
    this.soundsOn = on
    this.soundsVolume = volume
    if (!this.ctx || !this.soundsBus) return
    this.soundsBus.gain.setTargetAtTime(on ? volume : 0, this.ctx.currentTime, 0.2)
  }

  setSoundsVolume(volume: number) {
    this.soundsVolume = volume
    if (this.ctx && this.soundsBus && this.soundsOn) {
      this.soundsBus.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.15)
    }
  }

  /** Turn the fireplace / cauldron loops on or off based on the scene. */
  setSceneObjects(present: { fireplace: boolean; cauldron: boolean }) {
    if (!this.ctx) return
    if (present.fireplace && this.soundsOn) this.startFireplace()
    else this.stopFireplace()
    if (present.cauldron && this.soundsOn) this.startCauldron()
    else this.stopCauldron()
  }

  /** Brown-ish noise buffer shared by the loops. */
  private noiseBuffer(seconds: number): AudioBuffer | null {
    if (!this.ctx) return null
    const length = Math.floor(this.ctx.sampleRate * seconds)
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.5
    }
    return buffer
  }

  private startFireplace() {
    if (!this.ctx || !this.soundsBus || this.fireplaceNodes) return
    const ctx = this.ctx
    const buffer = this.noiseBuffer(3)
    if (!buffer) return

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 900
    lowpass.Q.value = 0.6

    const gain = ctx.createGain()
    gain.gain.value = 0.16

    source.connect(lowpass)
    lowpass.connect(gain)
    gain.connect(this.soundsBus)
    source.start()

    // random crackle pops
    const popTimer = window.setInterval(() => {
      if (!this.ctx || !this.soundsBus) return
      if (Math.random() > 0.45) return
      const at = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const popGain = this.ctx.createGain()
      osc.type = 'square'
      osc.frequency.setValueAtTime(1200 + Math.random() * 900, at)
      osc.frequency.exponentialRampToValueAtTime(180 + Math.random() * 120, at + 0.05)
      popGain.gain.setValueAtTime(0.06 + Math.random() * 0.05, at)
      popGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.09)
      osc.connect(popGain)
      popGain.connect(this.soundsBus)
      osc.start(at)
      osc.stop(at + 0.12)
    }, 420)

    this.fireplaceNodes = {
      stop: () => {
        window.clearInterval(popTimer)
        try {
          source.stop()
        } catch {
          /* already stopped */
        }
        gain.disconnect()
      },
    }
  }

  private stopFireplace() {
    this.fireplaceNodes?.stop()
    this.fireplaceNodes = null
  }

  private startCauldron() {
    if (!this.ctx || !this.soundsBus || this.cauldronNodes) return
    const ctx = this.ctx
    const buffer = this.noiseBuffer(2)
    if (!buffer) return

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.playbackRate.value = 0.6

    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 260
    band.Q.value = 3

    const gain = ctx.createGain()
    gain.gain.value = 0.1

    // slow wobble so the bubbling feels alive
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.frequency.value = 0.7
    lfoGain.gain.value = 90
    lfo.connect(lfoGain)
    lfoGain.connect(band.frequency)
    lfo.start()

    source.connect(band)
    band.connect(gain)
    gain.connect(this.soundsBus)
    source.start()

    // individual bubbles
    const bubbleTimer = window.setInterval(() => {
      if (!this.ctx || !this.soundsBus) return
      if (Math.random() > 0.55) return
      const at = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const bubbleGain = this.ctx.createGain()
      const start = 90 + Math.random() * 140
      osc.type = 'sine'
      osc.frequency.setValueAtTime(start, at)
      osc.frequency.exponentialRampToValueAtTime(start * (1.8 + Math.random()), at + 0.12)
      bubbleGain.gain.setValueAtTime(0.0001, at)
      bubbleGain.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.04, at + 0.02)
      bubbleGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16)
      osc.connect(bubbleGain)
      bubbleGain.connect(this.soundsBus)
      osc.start(at)
      osc.stop(at + 0.2)
    }, 300)

    this.cauldronNodes = {
      stop: () => {
        window.clearInterval(bubbleTimer)
        try {
          source.stop()
          lfo.stop()
        } catch {
          /* already stopped */
        }
        gain.disconnect()
      },
    }
  }

  private stopCauldron() {
    this.cauldronNodes?.stop()
    this.cauldronNodes = null
  }

  /** Stop everything (used when the page is hidden). */
  suspend() {
    this.stopFireplace()
    this.stopCauldron()
    this.stopMusicLoop()
  }
}

export const audioEngine = new AudioEngine()
