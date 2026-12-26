'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  WEEKDAYS_KO,
  formatDateWithWeekday,
  formatMonthDay,
  formatMonthTitle,
  fromDateKey,
  monthGrid,
  startOfWeek,
  weekDates,
} from '@/lib/pawsmile/date'
import { cn } from '@/lib/utils'

export type CalendarMode = 'week' | 'month'

export function RecordCalendar({
  viewDate,
  selectedDate,
  mode,
  markedDates,
  today,
  onModeChange,
  onSelectDate,
  onNavigate,
}: {
  viewDate: string
  selectedDate: string
  mode: CalendarMode
  markedDates: Set<string>
  today: string
  onModeChange: (mode: CalendarMode) => void
  onSelectDate: (dateKey: string) => void
  onNavigate: (delta: number) => void
}) {
  const view = fromDateKey(viewDate)
  const year = view.getFullYear()
  const monthIndex = view.getMonth()
  const todayDate = fromDateKey(today)
  const week = weekDates(viewDate)
  const cells = monthGrid(year, monthIndex)

  const canGoNext =
    mode === 'week'
      ? startOfWeek(viewDate) < startOfWeek(today)
      : year * 12 + monthIndex < todayDate.getFullYear() * 12 + todayDate.getMonth()

  const weekRange = `${formatMonthDay(week[0])} – ${formatMonthDay(week[6])}`
  const markedInMonth = cells.filter((cell) => cell.inMonth && markedDates.has(cell.key)).length
  const monthTitle = formatMonthTitle(year, monthIndex)

  return (
    <section
      aria-label="기록 달력"
      className="rounded-[26px] border border-line bg-card p-4 shadow-[0_1px_2px_rgba(36,55,44,0.03),0_18px_40px_-30px_rgba(36,55,44,0.25)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-sans font-semibold text-[21px] leading-[1.3] tracking-[-0.03em] text-foreground">
          {monthTitle}
        </h2>
        <div
          className="flex rounded-[14px] bg-muted p-1"
          role="group"
          aria-label="달력 보기 방식"
        >
          {(['week', 'month'] as CalendarMode[]).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => onModeChange(option)}
              className={cn(
                'pressable min-h-10 rounded-[11px] px-3.5 text-[13px] font-semibold transition-colors',
                mode === option
                  ? 'bg-card text-foreground shadow-[0_2px_8px_rgba(36,55,44,0.08)]'
                  : 'text-muted-foreground',
              )}
            >
              {option === 'week' ? '주간' : '월간'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          aria-label={mode === 'week' ? '이전 주' : '이전 달'}
          onClick={() => onNavigate(-1)}
          className="pressable flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="text-[13px] font-semibold text-foreground">
          {mode === 'week' ? weekRange : `기록이 있는 날 ${markedInMonth}일`}
        </p>
        <button
          type="button"
          aria-label={mode === 'week' ? '다음 주' : '다음 달'}
          disabled={!canGoNext}
          onClick={() => onNavigate(1)}
          className="pressable flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted disabled:opacity-25"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {mode === 'week' ? (
        <div className="mt-1 grid grid-cols-7 gap-1" role="group" aria-label="주간 날짜 선택">
          {week.map((key) => {
            const date = fromDateKey(key)
            const selected = key === selectedDate
            const isToday = key === today
            const future = key > today
            const marked = markedDates.has(key)
            return (
              <button
                key={key}
                type="button"
                disabled={future}
                aria-pressed={selected}
                aria-label={`${formatDateWithWeekday(key)}${marked ? ', 기록 있음' : ''}`}
                onClick={() => onSelectDate(key)}
                className={cn(
                  'pressable flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-[18px] transition-colors',
                  selected
                    ? 'bg-primary text-primary-foreground shadow-[0_12px_24px_-14px_rgba(54,92,72,0.7)]'
                    : future
                      ? 'text-muted-foreground/35'
                      : isToday
                        ? 'bg-sage-soft text-foreground'
                        : 'text-foreground hover:bg-muted',
                )}
              >
                <span
                  className={cn(
                    'text-[11px] font-medium leading-none',
                    selected
                      ? 'text-primary-foreground/90'
                      : date.getDay() === 0
                        ? 'text-clay/80'
                        : 'text-muted-foreground',
                  )}
                >
                  {WEEKDAYS_KO[date.getDay()]}
                </span>
                <span className="tabular text-[17px] font-semibold leading-none">
                  {date.getDate()}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    marked ? (selected ? 'bg-accent' : 'bg-primary') : 'bg-transparent',
                  )}
                />
              </button>
            )
          })}
        </div>
      ) : (
        <>
          <div className="mt-2 grid grid-cols-7 gap-1" aria-hidden="true">
            {WEEKDAYS_KO.map((day) => (
              <span
                key={day}
                className={cn(
                  'py-1 text-center text-[11px] font-medium',
                  day === '일' ? 'text-clay/75' : 'text-muted-foreground',
                )}
              >
                {day}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1" role="group" aria-label="월간 날짜 선택">
            {cells.map((cell) => {
              if (!cell.inMonth) {
                return <span key={cell.key} className="h-[46px]" aria-hidden="true" />
              }
              const selected = cell.key === selectedDate
              const isToday = cell.key === today
              const future = cell.key > today
              const marked = markedDates.has(cell.key)
              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={future}
                  aria-pressed={selected}
                  aria-label={`${formatDateWithWeekday(cell.key)}${marked ? ', 기록 있음' : ''}`}
                  onClick={() => onSelectDate(cell.key)}
                  className={cn(
                    'pressable relative flex h-[46px] flex-col items-center justify-center rounded-[14px] text-[15px] font-semibold transition-colors',
                    selected
                      ? 'bg-primary text-primary-foreground shadow-[0_10px_20px_-14px_rgba(54,92,72,0.7)]'
                      : future
                        ? 'text-muted-foreground/35'
                        : isToday
                          ? 'bg-sage-soft text-primary'
                          : 'text-foreground hover:bg-muted',
                  )}
                >
                  <span className="tabular leading-none">{cell.day}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute bottom-1.5 h-1 w-1 rounded-full',
                      marked ? (selected ? 'bg-accent' : 'bg-primary') : 'bg-transparent',
                    )}
                  />
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
