'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Pause, Play, RotateCcw, SkipForward, X } from 'lucide-react'
import { toast } from 'sonner'
import { METHOD_HINT, METHOD_LABEL, MOOD_LABEL } from '@/lib/content'
import { formatClock, formatDuration } from '@/lib/dates'
import { useApp } from '@/lib/store'
import type { BrushMethod, Mood } from '@/lib/types'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

const TOTAL = 120
const RADIUS = 100
const CIRC = 2 * Math.PI * RADIUS
const ZONES = [tr("윗니 바깥쪽"), tr("윗니 안쪽"), tr("아랫니 바깥쪽"), tr("아랫니 안쪽")]
const METHODS: BrushMethod[] = ['finger', 'gauze', 'brush']

type Phase = 'setup' | 'running' | 'paused' | 'done'

interface BrushTimerProps {
  open: boolean
  petId: string
  petName: string
  initialMethod?: BrushMethod
  onClose: () => void
}

export function BrushTimer({ open, petId, petName, initialMethod = 'gauze', onClose }: BrushTimerProps) {
  const { actions } = useApp()
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [phase, setPhase] = useState<Phase>('setup')
  const [elapsed, setElapsed] = useState(0)
  const [method, setMethod] = useState<BrushMethod>(initialMethod)
  const [mood, setMood] = useState<Mood>(4)
  const [memo, setMemo] = useState('')
  const savedRef = useRef(false)

  useEffect(() => {
    setHost(document.getElementById('phone-frame'))
  }, [])

  useEffect(() => {
    if (!open) return
    setPhase('setup')
    setElapsed(0)
    setMood(4)
    setMemo('')
    setMethod(initialMethod)
    savedRef.current = false
  }, [open, initialMethod])

  // 시각 차이로 계산합니다. 화면이 꺼지거나 앱을 전환하면 setInterval이 멈추기 때문입니다.
  const elapsedRef = useRef(0)
  elapsedRef.current = elapsed

  useEffect(() => {
    if (phase !== 'running') return
    const startedAt = Date.now() - elapsedRef.current * 1000
    const tick = () => setElapsed(Math.min(TOTAL, Math.floor((Date.now() - startedAt) / 1000)))
    const id = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [phase])

  useEffect(() => {
    if (phase === 'running' && elapsed >= TOTAL) setPhase('done')
  }, [elapsed, phase])

  const handleClose = useCallback(() => {
    if ((phase === 'running' || phase === 'paused') && elapsed > 0) {
      toast(tr("타이머를 그만뒀어요"), { description: tr("완료하기 전에는 기록되지 않아요.") })
    }
    onClose()
  }, [elapsed, onClose, phase])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const scroller = document.getElementById('app-scroll')
    const previousOverflow = scroller?.style.overflow
    if (scroller) scroller.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (scroller) scroller.style.overflow = previousOverflow ?? ''
    }
  }, [open, handleClose])

  if (!open || !host) return null

  const zoneIndex = Math.min(3, Math.floor(elapsed / 30))
  const progress = Math.min(1, elapsed / TOTAL)
  const remaining = Math.max(0, TOTAL - elapsed)

  const start = () => {
    if (elapsed >= TOTAL) setElapsed(0)
    setPhase('running')
  }

  const reset = () => {
    setElapsed(0)
    setPhase('setup')
  }

  const save = () => {
    if (savedRef.current) return
    savedRef.current = true
    const durationSec = Math.max(1, elapsed)
    actions.logBrushing({ petId, durationSec, method, mood, memo })
    toast.success(tr("오늘의 양치를 기록했어요"), {
      description: `${formatDuration(durationSec)} · ${METHOD_LABEL[method]}`,
    })
    onClose()
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr("{0} 양치 타이머", [petName])}
      className="anim-fade no-scrollbar absolute inset-0 z-[60] overflow-y-auto overscroll-contain bg-forest text-cream"
    >
      
      <div className="flex min-h-full flex-col">
        
        <div className="flex items-center justify-between px-5 pb-2 pt-[max(1.1rem,env(safe-area-inset-top))]">
          
          <button
            type="button"
            onClick={handleClose}
            aria-label={tr("타이머 닫기")}
            className="grid size-10 place-items-center rounded-full bg-cream/10 text-cream ring-1 ring-cream/15 transition hover:bg-cream/15 active:scale-95"
          >
            
            <X className="size-5" />
          </button>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-cream/65">
            
            {petName} · DAILY BRUSH
          </p>
          <span className="size-10" aria-hidden="true" />
        </div>

        {phase === 'done' ? (
          <div className="anim-rise flex flex-1 flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
            
            <div className="flex flex-col items-center text-center">
              
              <span className="grid size-16 place-items-center rounded-full bg-cream text-forest">
                
                <Check className="size-8" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <p className="mt-4 text-[10.5px] font-semibold tracking-[0.24em] text-sage-300">
                
                WELL DONE
              </p>
              <h2 className="mt-1.5 text-[25px] font-bold tracking-tight">{tr("오늘의 양치 완료!")}</h2>
              <p className="mt-1.5 text-[12.5px] text-cream/65">{tr("{0}의 구강 건강을 지켜냈어요 · {1} · {2}", [petName, formatDuration(elapsed), METHOD_LABEL[method]])}</p>
            </div>

            <div className="mt-7">
              
              <p id="mood-label" className="text-[12.5px] font-semibold text-cream/80">
                {tr("오늘 양치, 어땠나요?")}</p>
              <div
                className="mt-2.5 flex items-center justify-between gap-2"
                role="group"
                aria-labelledby="mood-label"
              >
                
                {([1, 2, 3, 4, 5] as Mood[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setMood(n)}
                    aria-pressed={mood === n}
                    aria-label={MOOD_LABEL[n]}
                    className={cn(
                      'size-11 rounded-full border text-[14px] font-bold tabular-nums transition-all outline-none focus-visible:ring-2 focus-visible:ring-cream/60',
                      mood === n
                        ? 'scale-105 border-cream bg-cream text-forest'
                        : 'border-cream/20 text-cream/70 hover:border-cream/45',
                    )}
                  >
                    
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-center text-[12px] text-cream/70" aria-live="polite">
                
                {MOOD_LABEL[mood]}
              </p>
            </div>

            <div className="mt-5">
              
              <label htmlFor="brush-memo" className="text-[12.5px] font-semibold text-cream/80">
                {tr("메모 (선택)")}</label>
              <textarea
                id="brush-memo"
                value={memo}
                onChange={(event) => setMemo(event.target.value)}
                rows={2}
                maxLength={120}
                placeholder={tr("예: 오른쪽 어금니를 조금 더 오래 닦았어요")}
                className="mt-2 w-full resize-none rounded-2xl border border-cream/15 bg-cream/10 px-3.5 py-3 text-[14px] leading-relaxed text-cream outline-none placeholder:text-cream/35 focus-visible:border-cream/45"
              />
            </div>

            <div className="mt-auto space-y-2 pt-6">
              
              <button
                type="button"
                onClick={save}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-cream text-[15.5px] font-bold text-forest transition hover:bg-white active:scale-[0.99]"
              >
                
                <Check className="size-5" aria-hidden="true" />{tr("기록 저장하기")}</button>
              <button
                type="button"
                onClick={reset}
                className="h-11 w-full rounded-full border border-cream/20 text-[13px] font-semibold text-cream/80 transition hover:bg-cream/10"
              >
                {tr("다시 타이머 시작")}</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            
            <div className="flex flex-1 flex-col items-center justify-center pt-4">
              
              <div
                className="relative"
                role="progressbar"
                aria-label={tr("양치 진행 시간")}
                aria-valuemin={0}
                aria-valuemax={TOTAL}
                aria-valuenow={elapsed}
                aria-valuetext={tr("{0} {1} 남음", [phase === 'setup' ? tr("시작 전") : ZONES[zoneIndex], formatClock(remaining)])}
              >
                
                <svg viewBox="0 0 240 240" className="size-[236px] -rotate-90" aria-hidden="true">
                  
                  <circle cx="120" cy="120" r={RADIUS} fill="none" stroke="rgba(246,243,233,0.12)" strokeWidth="10" />
                  <circle
                    cx="120"
                    cy="120"
                    r={RADIUS}
                    fill="none"
                    stroke="var(--cream)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={CIRC}
                    strokeDashoffset={CIRC * (1 - progress)}
                    className="transition-[stroke-dashoffset] duration-700 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  
                  <p className="font-serif text-[56px] leading-none tracking-tight tabular-nums">
                    
                    {formatClock(remaining)}
                  </p>
                  <p className="mt-2 text-[10.5px] font-medium tracking-[0.2em] text-cream/60">
                    
                    {phase === 'setup' ? tr("2분 타이머") : phase === 'paused' ? tr("일시정지") : tr("남은 시간")}
                  </p>
                </div>
              </div>

              <div className="mt-5 text-center">
                
                <p aria-live="polite" className="text-[17px] font-bold tracking-tight text-cream">
                  
                  {phase === 'setup' ? METHOD_HINT[method] : ZONES[zoneIndex]}
                </p>
                <p className="mt-1 text-[12px] text-cream/65">
                  
                  {phase === 'setup'
                    ? tr("30초씩 네 구간을 차례로 닦아요")
                    : tr("작은 원을 그리며 부드럽게 닦아주세요")}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              
              {ZONES.map((zone, i) => {
                const done = elapsed >= (i + 1) * 30
                const current = phase !== 'setup' && i === zoneIndex
                return (
                  <div
                    key={zone}
                    className={cn(
                      'flex items-center gap-2 rounded-2xl px-3 py-2.5 text-[12px] transition-colors',
                      done
                        ? 'bg-cream/12 text-cream'
                        : current
                          ? 'bg-cream/10 text-cream ring-1 ring-cream/35'
                          : 'bg-cream/[0.04] text-cream/50',
                    )}
                  >
                    
                    <span
                      className={cn(
                        'grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold tabular-nums',
                        done ? 'bg-cream text-forest' : 'bg-cream/10 text-cream/80',
                      )}
                    >
                      
                      {done ? <Check className="size-3" strokeWidth={2.8} aria-hidden="true" /> : i + 1}
                    </span>
                    <span className="font-medium">{zone}</span>
                  </div>
                )
              })}
            </div>

            {phase === 'setup' && (
              <div
                className="mt-4 grid grid-cols-3 gap-2"
                role="group"
                aria-label={tr("양치 도구 선택")}
              >
                
                {METHODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    aria-pressed={method === m}
                    className={cn(
                      'rounded-2xl border px-2 py-2.5 text-[12.5px] font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-cream/50',
                      method === m
                        ? 'border-cream bg-cream text-forest'
                        : 'border-cream/20 text-cream/75 hover:border-cream/40',
                    )}
                  >
                    
                    {METHOD_LABEL[m].replace(tr(" 양치"), '')}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              
              {phase === 'setup' && (
                <>
                  
                  <button
                    type="button"
                    onClick={start}
                    className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-cream text-[15.5px] font-bold text-forest transition hover:bg-white active:scale-[0.99]"
                  >
                    
                    <Play className="size-[18px] fill-current" aria-hidden="true" />{tr("양치 시작하기")}</button>
                  <p className="text-center text-[11.5px] leading-relaxed text-cream/50">
                    {tr("중간에 멈춰도 괜찮아요. 아이가 편안할 때 다시 시작해요.")}</p>
                </>
              )}
              {phase === 'running' && (
                <>
                  
                  <button
                    type="button"
                    onClick={() => setPhase('paused')}
                    className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-cream text-[15.5px] font-bold text-forest transition hover:bg-white active:scale-[0.99]"
                  >
                    
                    <Pause className="size-[18px] fill-current" aria-hidden="true" />{tr("잠시 멈추기")}</button>
                  {elapsed >= 15 && (
                    <button
                      type="button"
                      onClick={() => setPhase('done')}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-cream/25 text-[13px] font-semibold text-cream/85 transition hover:bg-cream/10"
                    >
                      
                      <SkipForward className="size-4" aria-hidden="true" />{tr("지금 마치기")}</button>
                  )}
                </>
              )}
              {phase === 'paused' && (
                <>
                  
                  <button
                    type="button"
                    onClick={() => setPhase('running')}
                    className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-cream text-[15.5px] font-bold text-forest transition hover:bg-white active:scale-[0.99]"
                  >
                    
                    <Play className="size-[18px] fill-current" aria-hidden="true" />{tr("계속하기")}</button>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-cream/25 text-[13px] font-semibold text-cream/85 transition hover:bg-cream/10"
                  >
                    
                    <RotateCcw className="size-4" aria-hidden="true" />{tr("처음부터")}</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    host,
  )
}
