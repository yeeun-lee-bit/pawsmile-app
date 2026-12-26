'use client'

import { useRouter } from 'next/navigation'
import { Check, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Button, ButtonLink } from '@/components/pawsmile/Button'
import { ConfirmSheet } from '@/components/pawsmile/Sheet'
import { todayKey } from '@/lib/pawsmile/date'
import { BACK_EVENT, isNativeApp, setNativeKeepAwake } from '@/lib/pawsmile/native'
import { getBrushedDates, getStreak, sessionsFor } from '@/lib/pawsmile/selectors'
import { playChime, unlockAudio } from '@/lib/pawsmile/sound'
import { josa } from '@/lib/pawsmile/korean'
import { usePawsmile } from '@/lib/pawsmile/store'
import { useReducedMotion } from '@/lib/pawsmile/useReducedMotion'
import { cn } from '@/lib/utils'

const TOTAL_MS = 120_000
const STEP_MS = 30_000
const RADIUS = 124
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const STEPS = [
  { label: '앞니', cue: '앞니부터 부드럽게, 작은 원을 그리며 닦아요.' },
  { label: '왼쪽', cue: '왼쪽 어금니 쪽을 천천히, 같은 결로 닦아요.' },
  { label: '오른쪽', cue: '오른쪽 어금니 쪽도 무리하지 않게 닦아요.' },
  { label: '잇몸', cue: '잇몸 경계를 따라 아주 가볍게 마무리해요.' },
]

const CONFETTI_COLORS = ['#365C48', '#A8BFA5', '#E9CBA5', '#FFFFFF', '#7D9B83']

type TimerStatus = 'idle' | 'running' | 'paused' | 'done'

interface WakeLockSentinelLike {
  release: () => Promise<void>
}

function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function Confetti({ active }: { active: boolean }) {
  const reducedMotion = useReducedMotion()
  const pieces = useMemo(
    () =>
      Array.from({ length: 22 }, (_, index) => ({
        left: (index * 37 + 9) % 100,
        drift: ((index * 53) % 140) - 70,
        rotate: 180 + ((index * 97) % 360),
        delay: (index * 137) % 900,
        duration: 2600 + ((index * 211) % 1100),
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        width: index % 3 === 0 ? 6 : 8,
        height: index % 3 === 0 ? 6 : 13,
        round: index % 4 === 0,
      })),
    [],
  )

  if (!active || reducedMotion) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] mx-auto max-w-[430px] overflow-hidden"
    >
      {pieces.map((piece, index) => {
        const style = {
          left: `${piece.left}%`,
          backgroundColor: piece.color,
          width: piece.width,
          height: piece.height,
          borderRadius: piece.round ? '999px' : '3px',
          '--confetti-dx': `${piece.drift}px`,
          '--confetti-rot': `${piece.rotate}deg`,
          '--confetti-delay': `${piece.delay}ms`,
          '--confetti-duration': `${piece.duration}ms`,
        } as CSSProperties
        return <span key={index} className="confetti-piece" style={style} />
      })}
    </div>
  )
}

export default function BrushPage() {
  const router = useRouter()
  const {
    data,
    activePet,
    activePetId,
    addBrushSession,
    updateSettings,
    notify,
  } = usePawsmile()
  const today = todayKey()
  const petLabel = activePet?.name.trim() || '우리 아이'

  const [status, setStatus] = useState<TimerStatus>('idle')
  const [remainingMs, setRemainingMs] = useState(TOTAL_MS)
  const [exitOpen, setExitOpen] = useState(false)

  const endAtRef = useRef<number | null>(null)
  const firstStartRef = useRef<number | null>(null)
  const finishedRef = useRef(false)

  const soundEnabled = data.settings.soundEnabled

  const finished = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    // 앱이 백그라운드에 있다가 돌아와도 실제로 2분이 끝난 시각으로 기록한다.
    const completedAt = new Date(Math.min(endAtRef.current ?? Date.now(), Date.now()))
    endAtRef.current = null
    setRemainingMs(0)
    setStatus('done')
    const startedAt = firstStartRef.current
      ? new Date(firstStartRef.current)
      : new Date(completedAt.getTime() - TOTAL_MS)
    addBrushSession({
      durationSec: TOTAL_MS / 1000,
      startedAt,
      completedAt,
    })
    if (soundEnabled) {
      playChime()
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([35, 45, 70])
      }
    }
  }, [addBrushSession, soundEnabled])

  useEffect(() => {
    if (status !== 'running') return
    const tick = () => {
      const endAt = endAtRef.current
      if (endAt === null) return
      const left = endAt - Date.now()
      if (left <= 0) {
        finished()
        return
      }
      setRemainingMs(left)
    }
    tick()
    const timer = window.setInterval(tick, 150)
    return () => window.clearInterval(timer)
  }, [status, finished])

  useEffect(() => {
    if (status !== 'running') return
    if (isNativeApp()) {
      void setNativeKeepAwake(true)
      return () => void setNativeKeepAwake(false)
    }
    let released = false
    let sentinel: WakeLockSentinelLike | null = null
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> }
    }
    if (nav.wakeLock) {
      nav.wakeLock
        .request('screen')
        .then((lock) => {
          if (released) {
            void lock.release()
          } else {
            sentinel = lock
          }
        })
        .catch(() => undefined)
    }
    return () => {
      released = true
      if (sentinel) void sentinel.release()
    }
  }, [status])

  useEffect(() => {
    if ((status !== 'running' && status !== 'paused') || exitOpen) return
    const handleBack = (event: Event) => {
      if (event.defaultPrevented) return
      event.preventDefault()
      setExitOpen(true)
    }
    window.addEventListener(BACK_EVENT, handleBack)
    return () => window.removeEventListener(BACK_EVENT, handleBack)
  }, [status, exitOpen])

  const start = () => {
    finishedRef.current = false
    if (firstStartRef.current === null) firstStartRef.current = Date.now()
    endAtRef.current = Date.now() + remainingMs
    setStatus('running')
    void unlockAudio()
  }

  const pause = () => {
    const endAt = endAtRef.current
    const left = endAt === null ? remainingMs : Math.max(0, endAt - Date.now())
    endAtRef.current = null
    if (left <= 0) {
      finished()
      return
    }
    setRemainingMs(left)
    setStatus('paused')
  }

  const resume = () => {
    endAtRef.current = Date.now() + remainingMs
    setStatus('running')
    void unlockAudio()
  }

  const requestExit = () => {
    if (status === 'running' || status === 'paused') {
      setExitOpen(true)
    } else {
      router.push('/')
    }
  }

  const toggleSound = () => {
    updateSettings({ soundEnabled: !soundEnabled })
    notify(soundEnabled ? '소리를 껐어요.' : '소리를 켰어요.')
  }

  const elapsed = TOTAL_MS - remainingMs
  const progress = status === 'done' ? 1 : Math.min(1, Math.max(0, elapsed / TOTAL_MS))
  const stepIndex = status === 'done' ? 3 : Math.min(3, Math.floor(Math.max(0, elapsed) / STEP_MS))
  const activeStep = STEPS[stepIndex]
  const sessionsToday = sessionsFor(data, activePetId).filter((session) => session.date === today).length
  const streak = getStreak(getBrushedDates(data, activePetId), today)

  const eyebrow =
    status === 'done'
      ? 'Smile Garden에 기록됐어요'
      : sessionsToday > 0
        ? `오늘 ${sessionsToday + 1}번째 양치`
        : '오늘의 양치'
  const heading =
    status === 'done'
      ? '오늘의 양치를 마쳤어요'
      : status === 'running'
        ? '천천히, 아이의 속도로'
        : status === 'paused'
          ? '잠시 쉬어가도 괜찮아요'
          : sessionsToday > 0
            ? '한 번 더, 2분을 함께해요'
            : '2분, 함께 시작해요'
  const lead =
    status === 'done'
      ? `${josa(petLabel, '과', '와')}의 2분이 기록됐어요.${streak > 0 ? ` 지금 ${streak}일 연속 양치 중이에요.` : ''}`
      : status === 'running' || status === 'paused'
        ? '서두르지 않아도 괜찮아요. 30초씩 네 구역을 차례로 닦아요.'
        : `${josa(petLabel, '과', '와')} 함께하는 작은 습관, 2분이면 충분해요.`

  return (
    <div className="screen-enter relative flex min-h-dvh flex-col overflow-hidden bg-background px-5 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-[max(env(safe-area-inset-top),0.9rem)]">
      <header className="flex items-center justify-between">
        <button
          type="button"
          aria-label={status === 'running' || status === 'paused' ? '양치 그만두기' : '양치 화면 닫기'}
          onClick={requestExit}
          className="pressable flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
        >
          <X className="h-[22px] w-[22px]" aria-hidden="true" />
        </button>
        <span className="text-[13px] font-semibold tracking-[-0.01em] text-muted-foreground">
          {petLabel}의 양치
        </span>
        <button
          type="button"
          aria-label={soundEnabled ? '소리 끄기' : '소리 켜기'}
          aria-pressed={!soundEnabled}
          onClick={toggleSound}
          className="pressable flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
        >
          {soundEnabled ? (
            <Volume2 className="h-[21px] w-[21px]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-[21px] w-[21px]" aria-hidden="true" />
          )}
        </button>
      </header>

      <div className="mx-auto flex w-full max-w-[360px] flex-1 flex-col items-center pt-3">
        <div className="text-center">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-primary/90">{eyebrow}</p>
          <h1 className="mt-2 text-balance font-sans font-semibold text-[27px] leading-[1.35] tracking-[-0.025em] text-foreground">
            {heading}
          </h1>
          <p className="mx-auto mt-2 max-w-[300px] text-pretty text-[14px] leading-relaxed text-muted-foreground">
            {lead}
          </p>
        </div>

        <div
          className="relative mt-6 flex h-[280px] w-[280px] shrink-0 items-center justify-center"
          role="timer"
          aria-label={`남은 시간 ${formatClock(remainingMs)}`}
          aria-live="off"
        >
          <svg viewBox="0 0 280 280" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="140" cy="140" r={RADIUS} fill="none" stroke="var(--line)" strokeWidth="10" />
            <circle
              cx="140"
              cy="140"
              r={RADIUS}
              fill="none"
              stroke={status === 'done' ? 'var(--garden)' : 'var(--primary)'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              style={{ transition: 'stroke-dashoffset 220ms linear, stroke 300ms ease' }}
            />
          </svg>
          <div className="relative flex flex-col items-center justify-center">
            {status === 'done' ? (
              <>
                <span className="completed-pop flex h-[76px] w-[76px] items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_16px_34px_-16px_rgba(54,92,72,0.6)]">
                  <Check className="h-9 w-9" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  2분 완료
                </span>
              </>
            ) : (
              <>
                <span className="tabular text-[58px] font-light leading-none tracking-[-0.025em] text-foreground">
                  {formatClock(remainingMs)}
                </span>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1.5 text-[12px] font-semibold text-primary">
                  {status === 'paused' ? '잠시 멈춤' : status === 'running' ? `${stepIndex + 1} · ${activeStep.label}` : '2분 타이머'}
                </span>
              </>
            )}
          </div>
        </div>

        {status === 'done' ? (
          <div className="mt-7 w-full rounded-[24px] border border-line bg-card px-5 py-4 text-center shadow-[0_14px_36px_-24px_rgba(36,55,44,0.22)]">
            <p className="text-[15px] font-semibold text-foreground">
              {petLabel}의 오늘 치아가 정원에 채워졌어요
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              오늘 기록은 스마일 가든과 기록 화면에서 다시 볼 수 있어요.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid w-full grid-cols-4 gap-2" aria-label="양치 순서">
              {STEPS.map((step, index) => {
                const isDone = index < stepIndex
                const isCurrent = index === stepIndex
                const idleFirst = status === 'idle' && index === 0
                return (
                  <div
                    key={step.label}
                    aria-current={isCurrent && status !== 'idle' ? 'step' : undefined}
                    className={cn(
                      'rounded-[15px] px-1 py-2.5 text-center transition-colors duration-300',
                      isCurrent && status !== 'idle'
                        ? 'bg-primary text-primary-foreground shadow-[0_10px_20px_-14px_rgba(54,92,72,0.7)]'
                        : isDone || idleFirst
                          ? 'bg-sage-soft text-primary'
                          : 'bg-muted text-muted-foreground',
                    )}
                  >
                    <span className="block text-[11px] font-medium opacity-65">{index + 1}</span>
                    <span className="mt-0.5 block text-[13px] font-semibold">{step.label}</span>
                  </div>
                )
              })}
            </div>
            <p className="mt-4 min-h-[44px] max-w-[300px] text-center text-[14px] font-medium leading-relaxed text-foreground">
              {status === 'idle'
                ? '시작을 누르면 앞니부터 30초씩 네 구역을 차례로 안내해요.'
                : activeStep.cue}
            </p>
          </>
        )}

        <div className="mt-auto w-full pt-7">
          {status === 'done' ? (
            <div className="space-y-2.5">
              <ButtonLink href="/" size="lg" className="w-full">
                홈으로 가기
              </ButtonLink>
              <ButtonLink href="/record" variant="outline" size="md" className="w-full">
                오늘 기록 보기
              </ButtonLink>
            </div>
          ) : status === 'idle' ? (
            <>
              <Button size="lg" className="w-full" onClick={start}>
                <Play className="h-[19px] w-[19px] fill-current" aria-hidden="true" />
                양치 시작하기
              </Button>
              <p className="mt-3 text-center text-[12px] leading-relaxed text-muted-foreground">
                아이가 불편해하거나 통증을 보이면 바로 멈춰 주세요.
              </p>
            </>
          ) : status === 'running' ? (
            <>
              <Button size="lg" variant="outline" className="w-full" onClick={pause}>
                <Pause className="h-[19px] w-[19px] fill-current" aria-hidden="true" />
                잠시 멈추기
              </Button>
              <p className="mt-3 text-center text-[12px] leading-relaxed text-muted-foreground">
                아이가 불편해하거나 통증을 보이면 바로 멈춰 주세요.
              </p>
            </>
          ) : (
            <>
              <Button size="lg" className="w-full" onClick={resume}>
                <Play className="h-[19px] w-[19px] fill-current" aria-hidden="true" />
                계속하기
              </Button>
              <button
                type="button"
                onClick={() => setExitOpen(true)}
                className="pressable mt-1 flex min-h-11 w-full items-center justify-center text-[14px] font-medium text-muted-foreground"
              >
                그만두기
              </button>
              <p className="text-center text-[12px] leading-relaxed text-muted-foreground">
                아이가 불편해하거나 통증을 보이면 바로 멈춰 주세요.
              </p>
            </>
          )}
        </div>
      </div>

      <Confetti active={status === 'done'} />

      <ConfirmSheet
        open={exitOpen}
        onClose={() => setExitOpen(false)}
        onConfirm={() => router.push('/')}
        title="양치를 그만둘까요?"
        description="지금 멈추면 오늘의 양치 기록에 남지 않아요. 아이가 힘들어하면 언제든 멈춰도 괜찮아요."
        confirmLabel="그만두기"
        cancelLabel="계속하기"
      />
    </div>
  )
}
