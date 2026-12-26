'use client'

import { Award, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  addDays,
  formatDotDate,
  formatMonthDay,
  formatMonthTitle,
  monthGrid,
  todayKey,
} from '@/lib/pawsmile/date'
import {
  getBadges,
  getBestStreak,
  getBrushedDates,
  getBrushingRate,
  getNextBadge,
  getStreak,
  sessionsFor,
} from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'
import { ToothIcon } from './Brand'
import { YearGarden } from './YearGarden'

type ViewMode = 'recent' | 'month' | 'year'

interface ToothTileProps {
  dateKey: string
  done: boolean
  isToday: boolean
  isFuture: boolean
  glow: boolean
  labelPrefix?: string
}

function ToothTile({ dateKey, done, isToday, isFuture, glow, labelPrefix = '' }: ToothTileProps) {
  if (isFuture) {
    return (
      <span
        role="img"
        aria-label={`${labelPrefix}${formatMonthDay(dateKey)} 기록 전`}
        className="flex aspect-square items-center justify-center rounded-[13px] bg-muted/45"
      >
        <span className="h-1 w-1 rounded-full bg-line" aria-hidden="true" />
      </span>
    )
  }

  return (
    <Link
      href={`/record?date=${dateKey}`}
      prefetch={false}
      aria-label={`${labelPrefix}${formatMonthDay(dateKey)} 양치 ${done ? '완료' : '기록 없음'}`}
      className={cn(
        'pressable relative flex aspect-square items-center justify-center rounded-[13px]',
        done ? 'bg-garden' : 'bg-tile-empty',
        isToday && !done && 'ring-1 ring-inset ring-oat',
        isToday && done && 'ring-2 ring-oat ring-offset-2 ring-offset-card',
        glow && 'pop-in ring-2 ring-oat ring-offset-2 ring-offset-card',
      )}
    >
      <ToothIcon
        className={cn(
          'h-[56%] w-[56%] transition-colors duration-500',
          done ? 'text-white' : 'text-tile-tooth',
        )}
      />
      {done && glow ? (
        <Sparkles
          className="sparkle-twinkle absolute right-0.5 top-0.5 h-3 w-3 text-white"
          aria-hidden="true"
        />
      ) : null}
    </Link>
  )
}

function TileLegend() {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="inline-flex items-center gap-1.5">
        <span className="flex h-4 w-4 items-center justify-center rounded-[5px] bg-garden">
          <ToothIcon className="h-2.5 w-2.5 text-white" />
        </span>
        양치 완료
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="flex h-4 w-4 items-center justify-center rounded-[5px] bg-tile-empty">
          <ToothIcon className="h-2.5 w-2.5 text-tile-tooth" />
        </span>
        기록 없음
      </span>
    </span>
  )
}

export function SmileGarden() {
  const { data, activePetId, activePet } = usePawsmile()
  const today = useMemo(() => todayKey(), [])
  const now = useMemo(() => new Date(), [])
  const [mode, setMode] = useState<ViewMode>('recent')
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() })

  const brushedDates = useMemo(() => getBrushedDates(data, activePetId), [data, activePetId])
  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const session of sessionsFor(data, activePetId)) {
      map.set(session.date, (map.get(session.date) ?? 0) + 1)
    }
    return map
  }, [data, activePetId])
  const totalSessions = Array.from(counts.values()).reduce((sum, count) => sum + count, 0)
  const currentStreak = getStreak(brushedDates, today)
  const bestStreak = getBestStreak(brushedDates)
  const recentRate = getBrushingRate(data, activePetId, 28, today)
  const badges = getBadges(bestStreak).filter((badge) => badge.threshold >= 7)
  const nextBadge = getNextBadge(bestStreak, currentStreak)
  const petLabel = activePet?.name.trim() || '우리 아이'

  const latestDoneDate = useMemo(() => {
    const done = Array.from(brushedDates).sort()
    return done[done.length - 1] ?? null
  }, [brushedDates])

  const recentDates = useMemo(
    () => Array.from({ length: 28 }, (_, index) => addDays(today, index - 27)),
    [today],
  )

  const currentMonthKey = now.getFullYear() * 12 + now.getMonth()
  const cursorMonthKey = cursor.year * 12 + cursor.month
  const canGoNext = cursorMonthKey < currentMonthKey

  const moveMonth = (delta: number) => {
    setCursor((prev) => {
      const date = new Date(prev.year, prev.month + delta, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })
  }

  const monthCells = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor])
  const monthDays = monthCells.filter((cell) => cell.inMonth && cell.key <= today)
  const monthDone = monthDays.filter((cell) => brushedDates.has(cell.key)).length
  const weekdays = ['일', '월', '화', '수', '목', '금', '토']
  const gardenGlowDate = mode === 'recent' ? latestDoneDate : latestDoneDate
  const hasAnyBrushing = brushedDates.size > 0

  return (
    <section aria-labelledby="smile-garden-heading" className="mt-5">
      <div className="flex items-end justify-between gap-3 px-0.5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/90">Smile Garden</p>
          <h2
            id="smile-garden-heading"
            className="mt-1 font-sans font-semibold text-[22px] leading-[1.3] tracking-[-0.03em] text-foreground"
          >
            스마일 가든
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
            치석 정도가 아니라, 매일의 양치 기록이에요.
          </p>
        </div>
        <div className="mb-0.5 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-sage-soft px-3 py-2">
          <span className="text-[11px] font-medium text-primary/90">연속</span>
          <span className="tabular text-[15px] font-bold leading-none text-primary">{currentStreak}일</span>
          <span className="h-3 w-px bg-primary/20" aria-hidden="true" />
          <span className="text-[11px] font-medium text-primary/90">누적</span>
          <span className="tabular text-[15px] font-bold leading-none text-primary">{totalSessions}회</span>
        </div>
      </div>

      <div className="mt-3.5 rounded-[24px] border border-line bg-card p-4 shadow-[0_1px_2px_rgba(36,55,44,0.03),0_14px_36px_-24px_rgba(36,55,44,0.22)]">
        <div className="flex items-center justify-between gap-3">
          <div className="grid min-h-11 flex-1 grid-cols-3 rounded-[15px] bg-muted p-1">
            <button
              type="button"
              onClick={() => setMode('recent')}
              aria-pressed={mode === 'recent'}
              className={cn(
                'pressable min-h-10 rounded-[12px] text-[13px] font-semibold transition-colors',
                mode === 'recent' ? 'bg-card text-foreground shadow-[0_2px_8px_rgba(36,55,44,0.08)]' : 'text-muted-foreground',
              )}
            >
              최근 28일
            </button>
            <button
              type="button"
              onClick={() => setMode('month')}
              aria-pressed={mode === 'month'}
              className={cn(
                'pressable min-h-10 rounded-[12px] text-[13px] font-semibold transition-colors',
                mode === 'month' ? 'bg-card text-foreground shadow-[0_2px_8px_rgba(36,55,44,0.08)]' : 'text-muted-foreground',
              )}
            >
              월간
            </button>
            <button
              type="button"
              onClick={() => setMode('year')}
              aria-pressed={mode === 'year'}
              className={cn(
                'pressable min-h-10 rounded-[12px] text-[13px] font-semibold transition-colors',
                mode === 'year' ? 'bg-card text-foreground shadow-[0_2px_8px_rgba(36,55,44,0.08)]' : 'text-muted-foreground',
              )}
            >
              연간
            </button>
          </div>
          {mode === 'month' ? (
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                aria-label="이전 달"
                onClick={() => moveMonth(-1)}
                className="pressable flex h-11 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="다음 달"
                disabled={!canGoNext}
                onClick={() => moveMonth(1)}
                className="pressable flex h-11 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted disabled:opacity-25"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        {mode === 'year' ? (
          <YearGarden counts={counts} today={today} />
        ) : mode === 'recent' ? (
          <>
            <div
              className="mt-4 grid grid-cols-7 gap-1.5"
              role="group"
              aria-label="최근 28일 동안의 양치 기록"
            >
              {recentDates.map((key) => {
                const done = brushedDates.has(key)
                const isToday = key === today
                return (
                  <ToothTile
                    key={key}
                    dateKey={key}
                    done={done}
                    isToday={isToday}
                    isFuture={false}
                    glow={done && key === gardenGlowDate && key === today}
                  />
                )
              })}
            </div>
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[12px] text-muted-foreground">
              <span className="tabular">
                {formatDotDate(recentDates[0])} — {formatDotDate(recentDates[27])}
              </span>
              <TileLegend />
            </div>
          </>
        ) : (
          <>
            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                aria-label="이전 달로 이동"
                onClick={() => moveMonth(-1)}
                className="relative flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground before:absolute before:-inset-1.5 before:content-['']"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="text-[14px] font-semibold text-foreground">
                {formatMonthTitle(cursor.year, cursor.month)}
              </p>
              <span className="h-8 w-8" aria-hidden="true" />
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1.5" aria-hidden="true">
              {weekdays.map((day) => (
                <span
                  key={day}
                  className={cn(
                    'pb-0.5 text-center text-[11px] font-medium',
                    day === '일' ? 'text-clay/70' : 'text-muted-foreground',
                  )}
                >
                  {day}
                </span>
              ))}
            </div>
            <div
              className="grid grid-cols-7 gap-1.5"
              role="group"
              aria-label={`${formatMonthTitle(cursor.year, cursor.month)} 양치 기록`}
            >
              {monthCells.map((cell) => {
                if (!cell.inMonth) {
                  return <span key={cell.key} className="aspect-square" aria-hidden="true" />
                }
                const done = brushedDates.has(cell.key)
                const isToday = cell.key === today
                const isFuture = cell.key > today
                return (
                  <ToothTile
                    key={cell.key}
                    dateKey={cell.key}
                    done={done}
                    isToday={isToday}
                    isFuture={isFuture}
                    glow={done && cell.key === gardenGlowDate}
                  />
                )
              })}
            </div>
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[12px] text-muted-foreground">
              <span className="tabular">
                {monthDone}일 / {monthDays.length}일
                {monthDays.length > 0 ? ` · ${Math.round((monthDone / monthDays.length) * 100)}%` : ''}
              </span>
              <TileLegend />
            </div>
          </>
        )}
      </div>

      <div className="mt-3.5 rounded-[22px] bg-oat-soft/70 px-4 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 text-[13px] leading-relaxed text-foreground">
            {hasAnyBrushing
              ? nextBadge
                ? `${nextBadge.badge.name}까지 연속 ${nextBadge.remaining}일 남았어요`
                : '스마일 배지를 모두 모았어요'
              : `${petLabel}의 첫 배지를 기다리고 있어요`}
          </p>
          {hasAnyBrushing ? (
            <span className="tabular shrink-0 text-[12px] text-muted-foreground">
              최근 28일 {recentRate.done}/{recentRate.total}일
            </span>
          ) : null}
        </div>
        <div className="mt-2.5 flex items-center gap-2">
          {badges.map((badge) => (
            <span
              key={badge.id}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[12px] font-semibold',
                badge.earned
                  ? 'border-oat/70 bg-card text-primary'
                  : 'border-line bg-card/55 text-muted-foreground',
              )}
              aria-label={`${badge.name} 배지, ${badge.earned ? '획득' : `${badge.threshold}일 연속 필요`}`}
            >
              <Award
                className={cn('h-3.5 w-3.5', badge.earned ? 'text-clay' : 'text-tile-tooth')}
                aria-hidden="true"
              />
              {badge.threshold}일
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
