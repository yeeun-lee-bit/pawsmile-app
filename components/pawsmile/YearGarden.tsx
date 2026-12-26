'use client'

import { useEffect, useMemo, useRef } from 'react'
import { addDays, formatMonthDay, fromDateKey } from '@/lib/pawsmile/date'
import { cn } from '@/lib/utils'

const LEVELS = ['bg-tile-empty', 'bg-sage', 'bg-garden', 'bg-garden-deep']

/** 최근 1년의 양치 횟수를 주 단위 잔디로 보여준다. 가장 최근 주가 먼저 보이도록 오른쪽 끝에서 시작한다. */
export function YearGarden({ counts, today }: { counts: Map<string, number>; today: string }) {
  const scroller = useRef<HTMLDivElement>(null)
  const weeks = useMemo(() => {
    const lastSunday = addDays(today, -fromDateKey(today).getDay())
    return Array.from({ length: 53 }, (_, week) => {
      const start = addDays(lastSunday, (week - 52) * 7)
      return Array.from({ length: 7 }, (_, day) => addDays(start, day))
    })
  }, [today])

  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [])

  const past = weeks.flat().filter((key) => key <= today)
  const days = past.filter((key) => counts.has(key)).length
  const total = past.reduce((sum, key) => sum + (counts.get(key) ?? 0), 0)

  return (
    <>
      <div
        ref={scroller}
        role="img"
        tabIndex={0}
        aria-label={`${formatMonthDay(past[0])}부터 1년 동안 ${days}일, ${total}번 양치했어요`}
        className="no-scrollbar mt-4 overflow-x-auto pb-1"
      >
        <div className="flex w-max gap-[3px]">
          {weeks.map((week, index) => {
            const month = fromDateKey(week[0]).getMonth()
            const newMonth = index === 0 || fromDateKey(weeks[index - 1][0]).getMonth() !== month
            return (
              <div key={week[0]} className="w-3">
                <span className="block h-4 whitespace-nowrap text-[10px] leading-none text-muted-foreground">
                  {newMonth && index < 51 ? `${month + 1}월` : ''}
                </span>
                {week.map((key) => (
                  <span
                    key={key}
                    className={cn(
                      'mt-[3px] block h-3 w-3 rounded-[3px]',
                      key > today ? 'bg-transparent' : LEVELS[Math.min(3, counts.get(key) ?? 0)],
                      key === today && 'ring-1 ring-oat',
                    )}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[12px] text-muted-foreground">
        <span>
          1년 동안 <strong className="font-semibold text-foreground">{days}일</strong> · {total}번
        </span>
        <span className="inline-flex items-center gap-1.5" aria-hidden="true">
          0회
          {LEVELS.map((level) => (
            <span key={level} className={cn('h-3 w-3 rounded-[3px]', level)} />
          ))}
          3회+
        </span>
      </div>
    </>
  )
}
