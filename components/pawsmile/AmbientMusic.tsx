'use client'

import { useEffect } from 'react'
import { usePawsmile } from '@/lib/pawsmile/store'
import { getAudioContext, playTone } from '@/lib/pawsmile/sound'

const PHRASES: number[][] = [
  [261.63, 392.0, 329.63, 523.25],
  [220.0, 329.63, 261.63, 440.0],
  [174.61, 261.63, 349.23, 440.0],
  [196.0, 293.66, 246.94, 392.0],
]

export function AmbientMusic() {
  const { data } = usePawsmile()
  const enabled = data.settings.musicEnabled && data.settings.soundEnabled

  useEffect(() => {
    if (!enabled) return
    const context = getAudioContext()
    if (!context) return

    let cancelled = false
    let timer: number | null = null
    let phraseIndex = 0

    const playPhrase = () => {
      if (cancelled || document.hidden || context.state !== 'running') return
      const notes = PHRASES[phraseIndex % PHRASES.length]
      const start = context.currentTime + 0.06
      notes.forEach((frequency, index) => {
        const at = start + index * 0.52
        playTone(context, {
          frequency,
          startAt: at,
          duration: 2.6,
          peak: index === 0 ? 0.024 : 0.018,
          type: 'triangle',
          attack: 0.035,
        })
        playTone(context, {
          frequency: frequency * 2,
          startAt: at,
          duration: 1.2,
          peak: 0.0035,
          type: 'sine',
          attack: 0.05,
        })
      })
      phraseIndex += 1
    }

    const startLoop = () => {
      if (cancelled || timer !== null) return
      playPhrase()
      timer = window.setInterval(playPhrase, 3900)
    }

    const handleGesture = () => {
      void context
        .resume()
        .then(() => {
          if (!cancelled) startLoop()
        })
        .catch(() => undefined)
    }

    if (context.state === 'running') {
      startLoop()
    } else {
      window.addEventListener('pointerdown', handleGesture)
      window.addEventListener('keydown', handleGesture)
    }

    return () => {
      cancelled = true
      if (timer !== null) window.clearInterval(timer)
      window.removeEventListener('pointerdown', handleGesture)
      window.removeEventListener('keydown', handleGesture)
    }
  }, [enabled])

  return null
}
