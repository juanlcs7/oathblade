import type { CombatVisualEvent } from '../core/combat/Projectile'

export const AUDIO_MUTED_STORAGE_KEY = 'oathblade_audio_muted'
export type UiAudioCue = 'upgrade' | 'quest_claim' | 'fast_travel' | 'button' | 'stair_shift'

type AudioContextConstructor = typeof AudioContext

function resolveAudioContextCtor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null
  const win = window as Window & {
    AudioContext?: AudioContextConstructor
    webkitAudioContext?: AudioContextConstructor
  }
  return win.AudioContext ?? win.webkitAudioContext ?? null
}

function readPersistedMuted(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false
    return window.localStorage.getItem(AUDIO_MUTED_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function persistMuted(muted: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(AUDIO_MUTED_STORAGE_KEY, muted ? '1' : '0')
  } catch {
    // Ignore storage unavailability.
  }
}

export class ProceduralAudioEngine {
  private ctx: AudioContext | null = null
  private muted: boolean
  private noiseBuffer: AudioBuffer | null = null

  constructor() {
    this.muted = readPersistedMuted()
  }

  isMuted(): boolean {
    return this.muted
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    persistMuted(muted)
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted)
    if (!this.muted) this.unlockAudio()
    return this.muted
  }

  unlockAudio(): boolean {
    const ctx = this.ensureContext(true)
    if (!ctx) return false
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    return true
  }

  private ensureContext(allowWhenMuted = false): AudioContext | null {
    if (this.muted && !allowWhenMuted) return null
    if (!this.ctx) {
      const Ctor = resolveAudioContextCtor()
      if (!Ctor) return null
      try {
        this.ctx = new Ctor()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      void this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  private jitter(baseFreq: number): number {
    return baseFreq * (0.95 + Math.random() * 0.1)
  }

  private playTone(options: {
    type: OscillatorType
    startFreq: number
    endFreq?: number
    duration: number
    gain: number
    delay?: number
  }): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime + (options.delay ?? 0)
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = options.type
    osc.frequency.setValueAtTime(Math.max(20, options.startFreq), now)
    if (options.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFreq), now + options.duration)
    }
    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.linearRampToValueAtTime(options.gain, now + Math.min(0.012, options.duration * 0.25))
    amp.gain.exponentialRampToValueAtTime(0.0001, now + options.duration)
    osc.connect(amp)
    amp.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + options.duration + 0.01)
  }

  private playFilteredNoise(duration: number, centerFreq: number, gain: number): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    if (!this.noiseBuffer || this.noiseBuffer.sampleRate !== ctx.sampleRate) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * 0.3))
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
      this.noiseBuffer = buffer
    }
    const now = ctx.currentTime
    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(centerFreq, now)
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, centerFreq * 0.35), now + duration)
    filter.Q.setValueAtTime(1.8, now)
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(gain, now)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    source.connect(filter)
    filter.connect(amp)
    amp.connect(ctx.destination)
    source.start(now)
    source.stop(now + duration + 0.01)
  }

  private playResonantSweep(startFreq: number, endFreq: number, duration: number, gain: number): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(startFreq * 3.2, now)
    filter.frequency.exponentialRampToValueAtTime(Math.max(140, endFreq * 2.2), now + duration)
    filter.Q.setValueAtTime(6.5, now)

    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.linearRampToValueAtTime(gain, now + 0.03)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    for (const detune of [-7, 7]) {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.detune.setValueAtTime(detune, now)
      osc.frequency.setValueAtTime(Math.max(30, startFreq), now)
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration)
      osc.connect(filter)
      osc.start(now)
      osc.stop(now + duration + 0.02)
    }

    filter.connect(amp)
    amp.connect(ctx.destination)
  }

  private playArpeggio(notes: readonly number[], stepSec: number, noteDuration: number, gain: number): void {
    notes.forEach((freq, index) => {
      this.playTone({
        type: 'triangle',
        startFreq: freq,
        endFreq: freq * 1.01,
        duration: noteDuration,
        gain,
        delay: index * stepSec,
      })
    })
  }

  playCombatEvent(event: CombatVisualEvent): void {
    if (!this.ensureContext()) return
    switch (event.type) {
      case 'arcane_spark':
        this.playTone({
          type: 'triangle',
          startFreq: this.jitter(560),
          endFreq: this.jitter(310),
          duration: 0.075,
          gain: 0.08,
        })
        break
      case 'spell_cast':
        this.playTone({
          type: 'sine',
          startFreq: this.jitter(460),
          endFreq: this.jitter(690),
          duration: 0.1,
          gain: 0.09,
        })
        break
      case 'cone_wave':
        this.playTone({
          type: 'triangle',
          startFreq: this.jitter(410),
          endFreq: this.jitter(220),
          duration: 0.13,
          gain: 0.1,
        })
        break
      case 'beam_fire':
        this.playTone({
          type: 'sawtooth',
          startFreq: this.jitter(680),
          endFreq: this.jitter(420),
          duration: 0.14,
          gain: 0.08,
        })
        break
      case 'hit': {
        const crit = event.isCritical === true
        this.playTone({
          type: 'sine',
          startFreq: crit ? 195 : 145,
          endFreq: 48,
          duration: crit ? 0.11 : 0.085,
          gain: crit ? 0.16 : 0.11,
        })
        if (crit) {
          this.playTone({
            type: 'triangle',
            startFreq: 340,
            endFreq: 120,
            duration: 0.08,
            gain: 0.1,
          })
        }
        break
      }
      case 'parry':
        this.playTone({ type: 'sine', startFreq: 880, duration: 0.28, gain: 0.13 })
        this.playTone({ type: 'triangle', startFreq: 1320, duration: 0.24, gain: 0.09 })
        break
      case 'guard_break':
      case 'shield_shatter':
        this.playFilteredNoise(0.18, 1200, 0.14)
        this.playTone({ type: 'sine', startFreq: 130, endFreq: 42, duration: 0.2, gain: 0.15 })
        break
      case 'meteor_impact':
        this.playFilteredNoise(0.22, 680, 0.16)
        this.playTone({ type: 'sine', startFreq: 140, endFreq: 38, duration: 0.24, gain: 0.18 })
        break
      case 'phoenix_wave':
        this.playArpeggio([329.63, 440, 554.37, 659.25], 0.045, 0.22, 0.11)
        this.playResonantSweep(220, 440, 0.36, 0.09)
        break
      case 'elemental_reaction':
        if (event.reaction === 'scalding_steam') {
          this.playFilteredNoise(0.24, 2100, 0.14)
          this.playResonantSweep(240, 140, 0.26, 0.09)
        } else if (event.reaction === 'crystalline_prison') {
          this.playTone({ type: 'sine', startFreq: 1046.5, duration: 0.28, gain: 0.11 })
          this.playTone({ type: 'triangle', startFreq: 1567.98, duration: 0.24, gain: 0.09, delay: 0.04 })
        } else {
          this.playResonantSweep(180, 95, 0.32, 0.12)
        }
        break
      case 'ultimate_beam':
      case 'boss_enrage':
      case 'clash_burst':
        this.playResonantSweep(
          event.type === 'boss_enrage' ? 110 : 180,
          event.type === 'ultimate_beam' ? 420 : 95,
          event.type === 'ultimate_beam' ? 0.42 : 0.32,
          0.12,
        )
        break
      case 'fast_travel':
        this.playUiCue('fast_travel')
        break
    }
  }

  playUiCue(cue: UiAudioCue): void {
    if (!this.ensureContext()) return
    switch (cue) {
      case 'upgrade':
        this.playArpeggio([440, 554.37, 659.25], 0.055, 0.14, 0.09)
        break
      case 'quest_claim':
        this.playArpeggio([523.25, 659.25, 783.99, 1046.5], 0.055, 0.16, 0.09)
        break
      case 'fast_travel':
        this.playArpeggio([392, 493.88, 587.33, 783.99], 0.06, 0.18, 0.09)
        break
      case 'button':
        this.playTone({ type: 'sine', startFreq: 520, endFreq: 640, duration: 0.045, gain: 0.05 })
        break
      case 'stair_shift':
        this.playFilteredNoise(0.48, 220, 0.12)
        this.playTone({ type: 'triangle', startFreq: 108, endFreq: 72, duration: 0.5, gain: 0.11 })
        break
    }
  }
}

export const gameAudio = new ProceduralAudioEngine()
