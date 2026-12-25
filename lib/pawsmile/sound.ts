let audioContext: AudioContext | null = null

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (audioContext) return audioContext
  const AudioCtor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtor) return null
  try {
    audioContext = new AudioCtor()
  } catch {
    return null
  }
  return audioContext
}

export async function unlockAudio(): Promise<AudioContext | null> {
  const context = getAudioContext()
  if (!context) return null
  if (context.state === 'suspended') {
    try {
      await context.resume()
    } catch {
      return context
    }
  }
  return context
}

export function playTone(
  context: AudioContext,
  options: {
    frequency: number
    startAt: number
    duration: number
    peak?: number
    type?: OscillatorType
    attack?: number
  },
): void {
  const { frequency, startAt, duration, peak = 0.05, type = 'sine', attack = 0.012 } = options
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, startAt)
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), startAt + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(startAt)
  oscillator.stop(startAt + duration + 0.05)
}

export function playTick(context?: AudioContext | null): void {
  const ctx = context ?? getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') void ctx.resume()
  const now = ctx.currentTime
  playTone(ctx, { frequency: 1180, startAt: now, duration: 0.045, peak: 0.022, type: 'sine' })
  playTone(ctx, { frequency: 590, startAt: now, duration: 0.035, peak: 0.012, type: 'triangle' })
}

export function playChime(context?: AudioContext | null): void {
  const ctx = context ?? getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') void ctx.resume()
  const now = ctx.currentTime
  const notes = [
    { frequency: 523.25, at: 0, peak: 0.045 },
    { frequency: 659.25, at: 0.14, peak: 0.04 },
    { frequency: 783.99, at: 0.28, peak: 0.036 },
    { frequency: 1046.5, at: 0.44, peak: 0.03 },
  ]
  for (const note of notes) {
    playTone(ctx, {
      frequency: note.frequency,
      startAt: now + note.at,
      duration: 1.25,
      peak: note.peak,
      type: 'triangle',
      attack: 0.02,
    })
    playTone(ctx, {
      frequency: note.frequency * 2,
      startAt: now + note.at,
      duration: 0.7,
      peak: note.peak * 0.22,
      type: 'sine',
      attack: 0.02,
    })
  }
}

export function playStepDone(context?: AudioContext | null): void {
  const ctx = context ?? getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') void ctx.resume()
  const now = ctx.currentTime
  playTone(ctx, { frequency: 659.25, startAt: now, duration: 0.55, peak: 0.035, type: 'triangle' })
  playTone(ctx, { frequency: 880, startAt: now + 0.12, duration: 0.7, peak: 0.03, type: 'triangle' })
}
