'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Check, ChevronRight, ListChecks, Play, Timer } from 'lucide-react'
import { BrushTimer } from '@/components/brush-timer'
import { NoPetState } from '@/components/shell/no-pet'
import { EmptyState, ScreenHeader, SectionTitle, StatTile } from '@/components/ui/kit'
import { METHOD_LABEL, MOOD_LABEL, TRAINING_STEPS } from '@/lib/content'
import {
  weekdayName,
  formatDuration,
  formatTime,
  parseKey,
  relativeDayLabel,
  todayKey,
} from '@/lib/dates'
import {
  bestStreak,
  brushedOn,
  completionRate,
  getActivePet,
  petLogs,
  trainingDoneIds,
} from '@/lib/selectors'
import { useApp } from '@/lib/store'
import type { BrushMethod } from '@/lib/types'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

export default function BrushPage() {
  const { state } = useApp()
  const pet = getActivePet(state)
  const [timerOpen, setTimerOpen] = useState(false)
  const hashHandled = useRef(false)
  const todayK = todayKey()

  useEffect(() => {
    if (hashHandled.current || !pet) return
    if (window.location.hash === '#timer') {
      hashHandled.current = true
      setTimerOpen(true)
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [pet])

  if (!pet) return <NoPetState />

  const logs = petLogs(state, pet.id)
  const todayLog = brushedOn(state, pet.id, todayK)
  const doneSteps = trainingDoneIds(state, pet.id)
  const nextStep = TRAINING_STEPS.find((s) => !doneSteps.has(s.id))?.id ?? 8
  const initialMethod: BrushMethod = nextStep <= 4 ? 'finger' : nextStep <= 6 ? 'gauze' : 'brush'

  const rate = completionRate(state, pet.id, 30, todayK)
  const recent = logs.filter((l) => {
    const days = (parseKey(todayK).getTime() - parseKey(l.date).getTime()) / 86_400_000
    return days <= 30
  })
  const avgSec = recent.length
    ? Math.round(recent.reduce((sum, l) => sum + l.durationSec, 0) / recent.length)
    : 0
  const best = bestStreak(state, pet.id)

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("양치 기록")} eyebrow="DAILY BRUSHING" backHref="/records" />

      <div className="px-5">
        
        <section aria-label={tr("오늘의 양치")}>
          
          {todayLog ? (
            <div className="overflow-hidden rounded-[1.9rem] bg-forest p-5 text-cream shadow-[0_24px_40px_-28px_rgba(29,49,37,0.75)]">
              
              <div className="flex items-center gap-3.5">
                
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-cream text-forest">
                  
                  <Check className="size-6" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <div>
                  
                  <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
                    
                    TODAY · DONE
                  </p>
                  <p className="mt-0.5 text-[20px] font-bold leading-tight tracking-tight">
                    {tr("오늘의 양치 완료")}</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                
                <div className="rounded-2xl bg-cream/10 py-2.5">
                  
                  <dt className="text-[10.5px] text-cream/60">{tr("완료 시간")}</dt>
                  <dd className="mt-0.5 text-[13.5px] font-semibold tabular-nums">
                    
                    {formatTime(todayLog.completedAt)}
                  </dd>
                </div>
                <div className="rounded-2xl bg-cream/10 py-2.5">
                  
                  <dt className="text-[10.5px] text-cream/60">{tr("양치 시간")}</dt>
                  <dd className="mt-0.5 text-[13.5px] font-semibold tabular-nums">
                    
                    {formatDuration(todayLog.durationSec)}
                  </dd>
                </div>
                <div className="rounded-2xl bg-cream/10 py-2.5">
                  
                  <dt className="text-[10.5px] text-cream/60">{tr("도구")}</dt>
                  <dd className="mt-0.5 text-[13.5px] font-semibold">
                    
                    {METHOD_LABEL[todayLog.method].replace(tr(" 양치"), '')}
                  </dd>
                </div>
              </dl>
              {todayLog.memo && (
                <p className="mt-3 rounded-2xl bg-cream/[0.07] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-cream/75">
                  
                  “{todayLog.memo}”
                </p>
              )}
              <button
                type="button"
                onClick={() => setTimerOpen(true)}
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-cream/25 text-[13.5px] font-semibold text-cream transition hover:bg-cream/10"
              >
                
                <Timer className="size-4" aria-hidden="true" />{tr("한 번 더 기록하기")}</button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[1.9rem] bg-forest p-5 text-cream shadow-[0_24px_40px_-28px_rgba(29,49,37,0.75)]">
              
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
                
                TODAY · 2:00
              </p>
              <p className="mt-1.5 text-[22px] font-bold leading-snug tracking-tight text-balance">
                {tr("2분 타이머로")}<br />{tr("오늘의 양치를 시작해요")}</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-cream/65">{tr("30초씩 네 구간을 차례로 닦아요. {0}가 편안하면 언제든 멈춰도 괜찮아요.", [pet.name])}</p>
              <button
                type="button"
                onClick={() => setTimerOpen(true)}
                className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-cream text-[15px] font-bold text-forest transition hover:bg-white active:scale-[0.99]"
              >
                
                <Play className="size-[18px] fill-current" aria-hidden="true" />{tr("2분 양치 시작하기")}</button>
            </div>
          )}
        </section>

        <div className="mt-3 grid grid-cols-3 gap-2">
          
          <StatTile label={tr("30일 완료율")} value={rate.pct} unit="%" />
          <StatTile
            label={tr("평균 양치")}
            value={Math.floor(avgSec / 60)}
            unit={tr("분 {0}초", [String(avgSec % 60).padStart(2, '0')])}
          />
          <StatTile label={tr("최고 연속")} value={best} unit={tr("일")} />
        </div>

        <section className="mt-6" aria-label={tr("최근 양치 기록")}>
          
          <SectionTitle title={tr("최근 양치 기록")} eyebrow="HISTORY" />
          {logs.length > 0 ? (
            <ul className="divide-y divide-border/60 overflow-hidden rounded-[1.7rem] border border-border/80 bg-card">
              
              {logs.slice(0, 12).map((log) => {
                const d = parseKey(log.date)
                return (
                  <li key={log.id} className="flex items-center gap-3 px-4 py-3">
                    
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary text-center">
                      
                      <span className="text-[9.5px] font-semibold leading-none text-sage-600">
                        
                        {weekdayName(d.getDay())}
                      </span>
                      <span className="mt-0.5 text-[15px] font-bold leading-none text-forest tabular-nums">
                        
                        {d.getDate()}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      
                      <span className="block text-[13.5px] font-semibold">
                        
                        {formatDuration(log.durationSec)}{' '}
                        <span className="font-normal text-muted-foreground">
                          
                          · {METHOD_LABEL[log.method]}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
                        
                        {relativeDayLabel(log.date)} {formatTime(log.completedAt)}
                        {log.memo ? ` · ${log.memo}` : ''}
                      </span>
                    </span>
                    <span
                      className="flex shrink-0 items-center gap-1"
                      role="img"
                      aria-label={tr("기분: {0}", [MOOD_LABEL[log.mood]])}
                      title={tr("기분: {0}", [MOOD_LABEL[log.mood]])}
                    >
                      
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={cn(
                            'size-1.5 rounded-full',
                            n <= log.mood ? 'bg-sage-500' : 'bg-muted',
                          )}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState
              icon={Timer}
              title={tr("아직 양치 기록이 없어요")}
              description={tr("2분 타이머로 첫 양치를 마치면 이곳에 기록이 쌓여요.")}
              action={
                <button
                  type="button"
                  onClick={() => setTimerOpen(true)}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[13.5px] font-semibold text-primary-foreground transition hover:bg-sage-700"
                >
                  {tr("첫 양치 시작하기")}</button>
              }
            />
          )}
        </section>

        <Link
          href="/care/training"
          className="mt-4 flex items-center gap-3.5 rounded-[1.6rem] bg-secondary p-4 transition hover:bg-sage-100"
        >
          
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card text-primary">
            
            <ListChecks className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            
            <span className="block text-[13.5px] font-bold">{tr("아이가 양치를 거부하나요?")}</span>
            <span className="mt-0.5 block text-[12px] leading-relaxed text-muted-foreground">
              {tr("4주 적응 훈련으로 한 단계씩 천천히 돌아가 볼 수 있어요.")}</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </div>

      <BrushTimer
        open={timerOpen}
        petId={pet.id}
        petName={pet.name}
        initialMethod={initialMethod}
        onClose={() => setTimerOpen(false)}
      />
    </div>
  )
}
