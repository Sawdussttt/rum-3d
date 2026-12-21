/**
 * Procedural audio — no external files, everything is synthesised with the
 * Web Audio API (the app must stay fully offline).
 *
 *   • music():    a slow, warm ambient loop (soft pad + sparse melody)
 *   • fireplace(): brown-noise flame rumble + random filtered noise crackles
 *   • cauldron():  low sine "bubbles" + a quiet filtered hiss
 *
 * Design notes (the "space blaster" bug):
 *   - the fireplace never uses an OscillatorNode; its crackles are short
 *     filtered NOISE bursts, so there is no high-frequency sweep or beep;
 *   - the cauldron's bubbles are low (90–240 Hz) and glide only slightly
 *     upward through a lowpass, which reads as a dull "blub", not a "pew".
 *
 * Browsers require a user gesture before audio can start, so `ensureRunning`
 * is only called from the settings / main-menu buttons.
 */

type AudioContextConstructor = typeof AudioContext

function getContextClass(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext ??
    null
  )
}

interface LoopHandle {
  stop: () => void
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
  private muted = false

  private fireplaceNodes: LoopHandle | null = null
  private cauldronNodes: LoopHandle | null = null
  /** Guards the recursive random timers against stale generations. */
  private loopGeneration = 0

  /** Shared noise buffers — generated once and reused by every loop. */
  private whiteNoise: AudioBuffer | null = null
  private brownNoise: AudioBuffer | null = null

  /** Create (or resume) the context. Must be triggered by a user gesture. */
  ensureRunning() {
    const Ctor = getContextClass()
    if (!Ctor) return false
    if (!this.ctx) {
      try {
        this.ctx = new Ctor()
        this.master = this.ctx.createGain()
        this.master.gain.value = this.muted ? 0 : 0.9
        this.master.connect(this.ctx.destination)

        this.musicBus = this.ctx.createGain()
        this.musicBus.gain.value = this.musicOn ? this.musicVolume : 0
        this.musicBus.connect(this.master)

        this.soundsBus = this.ctx.createGain()
        this.soundsBus.gain.value = this.soundsOn ? this.soundsVolume : 0
        this.soundsBus.connect(this.master)

        this.whiteNoise = this.makeWhiteNoise(2)
        this.brownNoise = this.makeBrownNoise(4)
      } catch {
        return false
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return true
  }

  // ------------------------------------------------------------- buffers ---

  private makeWhiteNoise(seconds: number): AudioBuffer | null {
    if (!this.ctx) return null
    const length = Math.floor(this.ctx.sampleRate * seconds)
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    return buffer
  }

  /** Brown-ish noise: integrated white noise, soft and rumbling. */
  private makeBrownNoise(seconds: number): AudioBuffer | null {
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

  // ------------------------------------------------------------- helpers ---

  /** A short noise burst through a bandpass — used for crackles. */
  private noiseBurst(options: {
    at: number
    duration: number
    gain: number
    frequency: number
    q?: number
    playbackRate?: number
  }) {
    if (!this.ctx || !this.soundsBus || !this.whiteNoise) return
    const { at, duration, gain, frequency, q = 1.1, playbackRate = 1 } = options
    const source = this.ctx.createBufferSource()
    source.buffer = this.whiteNoise
    source.playbackRate.value = playbackRate

    const band = this.ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = frequency
    band.Q.value = q

    const envelope = this.ctx.createGain()
    envelope.gain.setValueAtTime(0.0001, at)
    // fast attack, exponential decay — no linear ramps, no whistle
    envelope.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), at + 0.004)
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration)

    source.connect(band)
    band.connect(envelope)
    envelope.connect(this.soundsBus)
    source.start(at)
    source.stop(at + duration + 0.02)
  }

  /** Schedule the next crackle, with random gaps and occasional pauses. */
  private scheduleCrackle(generation: number) {
    if (!this.fireplaceNodes || generation !== this.loopGeneration) return
    const pause = Math.random() < 0.18
    const delay = pause ? 500 + Math.random() * 500 : 60 + Math.random() * 340
    window.setTimeout(() => {
      if (!this.fireplaceNodes || generation !== this.loopGeneration) return
      const at = (this.ctx?.currentTime ?? 0) + 0.01
      // occasional louder soft "click" — low-mid band, never a whistle
      if (Math.random() < 0.08) {
        this.noiseBurst({
          at,
          duration: 0.05 + Math.random() * 0.03,
          gain: 0.1 + Math.random() * 0.06,
          frequency: 300 + Math.random() * 500,
          q: 0.8,
          playbackRate: 0.7,
        })
      } else {
        this.noiseBurst({
          at,
          duration: 0.01 + Math.random() * 0.03,
          gain: 0.04 + Math.random() * 0.09,
          frequency: 1200 + Math.random() * 3300,
          q: 1.2,
          playbackRate: 0.85 + Math.random() * 0.5,
        })
      }
      this.scheduleCrackle(generation)
    }, delay)
  }

  // --------------------------------------------------------------- music ---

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
      chord.forEach((freq, index) => {
        this.tone(freq, now, barLength * 1.05, {
          type: index % 2 === 0 ? 'triangle' : 'sine',
          gain: 0.055 / (index * 0.35 + 1),
          attack: 0.6,
          detune: index === 0 ? 0 : (index - 1.5) * 4,
        })
      })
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

  // -------------------------------------------------------------- mute -----

  setMuted(muted: boolean) {
    this.muted = muted
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.05)
    }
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

  // ------------------------------------------------------------ fireplace ---

  private startFireplace() {
    if (!this.ctx || !this.soundsBus || this.fireplaceNodes) return
    if (!this.brownNoise) return
    const ctx = this.ctx

    // flame rumble: looping brown noise → lowpass, with a slow breathing LFO
    const source = ctx.createBufferSource()
    source.buffer = this.brownNoise
    source.loop = true

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 420
    lowpass.Q.value = 0.5

    const rumble = ctx.createGain()
    rumble.gain.value = 0.18

    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.05
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.3
    lfo.connect(lfoGain)
    lfoGain.connect(rumble.gain)

    const lfoFilter = ctx.createGain()
    lfoFilter.gain.value = 120
    const lfo2 = ctx.createOscillator()
    lfo2.frequency.value = 0.21
    lfo2.connect(lfoFilter)
    lfoFilter.connect(lowpass.frequency)

    source.connect(lowpass)
    lowpass.connect(rumble)
    rumble.connect(this.soundsBus)
    source.start()
    lfo.start()
    lfo2.start()

    this.fireplaceNodes = {
      stop: () => {
        try {
          source.stop()
          lfo.stop()
          lfo2.stop()
        } catch {
          /* already stopped */
        }
        rumble.disconnect()
        lfoGain.disconnect()
        lfoFilter.disconnect()
      },
    }

    // random crackles (noise bursts only — no oscillator sweeps)
    this.scheduleCrackle(this.loopGeneration)
  }

  private stopFireplace() {
    this.loopGeneration += 1
    this.fireplaceNodes?.stop()
    this.fireplaceNodes = null
  }

  // ------------------------------------------------------------- cauldron ---

  private startCauldron() {
    if (!this.ctx || !this.soundsBus || this.cauldronNodes) return
    const ctx = this.ctx

    // quiet boiling hiss
    const hiss = ctx.createBufferSource()
    if (this.whiteNoise) {
      hiss.buffer = this.whiteNoise
      hiss.loop = true
      hiss.playbackRate.value = 0.5
    }

    const hissBand = ctx.createBiquadFilter()
    hissBand.type = 'bandpass'
    hissBand.frequency.value = 650
    hissBand.Q.value = 0.7

    const hissGain = ctx.createGain()
    hissGain.gain.value = 0.022

    const hissLfoGain = ctx.createGain()
    hissLfoGain.gain.value = 0.012
    const hissLfo = ctx.createOscillator()
    hissLfo.frequency.value = 0.6
    hissLfo.connect(hissLfoGain)
    hissLfoGain.connect(hissGain.gain)

    hiss.connect(hissBand)
    hissBand.connect(hissGain)
    hissGain.connect(this.soundsBus)
    hiss.start()
    hissLfo.start()

    // the handle must exist before the first bubble is scheduled
    this.cauldronNodes = { stop: () => undefined }

    const generation = this.loopGeneration
    const scheduleBubble = () => {
      if (!this.cauldronNodes || generation !== this.loopGeneration) return
      if (!this.ctx || !this.soundsBus) return
      const at = this.ctx.currentTime + 0.01
      const start = 90 + Math.random() * 150
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      const lowpass = this.ctx.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.frequency.value = 700 + Math.random() * 500

      osc.type = Math.random() < 0.5 ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(start, at)
      // gentle upward glide over 30–70 ms, then a soft decay: a dull "blub"
      osc.frequency.exponentialRampToValueAtTime(start * (1.2 + Math.random() * 0.15), at + 0.06)
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.04, at + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16)

      osc.connect(lowpass)
      lowpass.connect(gain)
      gain.connect(this.soundsBus)
      osc.start(at)
      osc.stop(at + 0.2)

      window.setTimeout(scheduleBubble, 250 + Math.random() * 950)
    }
    scheduleBubble()

    this.cauldronNodes = {
      stop: () => {
        try {
          hiss.stop()
          hissLfo.stop()
        } catch {
          /* already stopped */
        }
        hissGain.disconnect()
        hissLfoGain.disconnect()
      },
    }
  }

  private stopCauldron() {
    this.loopGeneration += 1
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
