'use client'

import { Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/pawsmile/Button'
import { buildCsv } from '@/lib/pawsmile/csv'
import { addDays, formatDateWithWeekday } from '@/lib/pawsmile/date'
import { isNativeApp, saveNativeFile } from '@/lib/pawsmile/native'
import { getCalendarMarkedDates, getDayEntries, type TimelineEntry } from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'
import { DiaryTimeline, describeTimelineEntry } from './DiaryTimeline'

const PERIODS = [
  { days: 30, label: '30일' },
  { days: 90, label: '90일' },
  { days: 365, label: '1년' },
  { days: 0, label: '전체' },
]

const KINDS = [
  { key: 'all', label: '모두' },
  { key: 'mouth', label: '구강 관찰' },
  { key: 'photo', label: '사진' },
  { key: 'weight', label: '몸무게' },
  { key: 'vet', label: '병원·투약' },
  { key: 'etc', label: '메모·식욕' },
  { key: 'brush', label: '양치' },
]

const MAX_DAYS = 60

function kindOf(entry: TimelineEntry): string {
  if (!entry.record) return entry.kind
  if (['oral', 'tartar', 'gum', 'breath'].includes(entry.record.type)) return 'mouth'
  if (['vet', 'medication'].includes(entry.record.type)) return 'vet'
  return entry.record.type === 'weight' ? 'weight' : 'etc'
}

const chip = (selected: boolean) =>
  cn(
    'pressable min-h-11 shrink-0 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
    selected ? 'border-primary bg-primary text-primary-foreground' : 'border-line bg-card text-muted-foreground',
  )

/** 기간·종류·낱말로 지난 기록을 찾고, 같은 기간의 기록을 표 파일로 내보낸다. */
export function RecordSearch({ today, onSelect }: { today: string; onSelect: (entry: TimelineEntry) => void }) {
  const { data, activePet, activePetId, demoMode, notify } = usePawsmile()
  const [query, setQuery] = useState('')
  const [days, setDays] = useState(90)
  const [kind, setKind] = useState('all')
  const from = days === 0 ? '0000-01-01' : addDays(today, -(days - 1))

  const groups = useMemo(() => {
    const word = query.trim().toLowerCase()
    return Array.from(getCalendarMarkedDates(data, activePetId))
      .filter((date) => date >= from && date <= today)
      .sort((a, b) => b.localeCompare(a))
      .map((date) => ({
        date,
        entries: getDayEntries(data, activePetId, date).filter((entry) => {
          if (kind !== 'all' && kindOf(entry) !== kind) return false
          if (!word) return true
          const info = describeTimelineEntry(entry)
          return `${info.typeLabel} ${info.title} ${info.detail}`.toLowerCase().includes(word)
        }),
      }))
      .filter((group) => group.entries.length > 0)
  }, [data, activePetId, from, today, kind, query])
  const total = groups.reduce((sum, group) => sum + group.entries.length, 0)

  const exportCsv = async () => {
    if (demoMode) {
      notify('예시 체험 중에는 내보낼 수 없어요.')
      return
    }
    const name = `pawsmile-records-${today.replace(/-/g, '')}.csv`
    const csv = buildCsv(data, activePet, from, today)
    if (isNativeApp()) {
      const result = await saveNativeFile(name, csv, 'utf8')
      if (result === 'saved') notify('내 파일의 Documents > PAWSMILE 폴더에 저장했어요.')
      if (result === 'shared') notify('파일을 선택한 앱으로 보냈어요.')
      if (result === 'failed') notify('파일을 저장하지 못했어요. 저장 공간을 확인해 주세요.')
      return
    }
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = Object.assign(document.createElement('a'), { href: url, download: name })
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    notify('표 파일을 저장했어요.')
  }

  return (
    <div>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="기록 검색"
          value={query}
          onChange={(event) => setQuery(event.target.value.slice(0, 40))}
          placeholder="예: 스케일링, 잇몸"
          className="h-12 w-full [&::-webkit-search-cancel-button]:hidden rounded-[16px] border border-line bg-card pl-10 pr-3 text-[15px] text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
      </div>
      <div role="group" aria-label="찾을 기간" className="mt-3 flex gap-2">
        {PERIODS.map((item) => (
          <button
            key={item.days}
            type="button"
            aria-pressed={days === item.days}
            onClick={() => setDays(item.days)}
            className={cn(chip(days === item.days), 'flex-1 px-0')}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div role="group" aria-label="기록 종류" className="no-scrollbar -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-0.5">
        {KINDS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={kind === item.key}
            onClick={() => setKind(item.key)}
            className={chip(kind === item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p role="status" className="text-[13px] font-semibold text-foreground">
          {total > 0 ? `기록 ${total}개` : '찾는 기록이 없어요'}
        </p>
        <Button size="sm" variant="outline" onClick={() => void exportCsv()}>
          <Download className="h-4 w-4" aria-hidden="true" />
          표 파일로 저장
        </Button>
      </div>
      <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
        표 파일에는 선택한 기간의 모든 종류가 담겨요. 엑셀이나 구글 시트에서 열 수 있어요.
      </p>

      {groups.slice(0, MAX_DAYS).map((group) => (
        <section key={group.date} className="mt-6">
          <h3 className="text-[14px] font-bold text-foreground">{formatDateWithWeekday(group.date)}</h3>
          <DiaryTimeline entries={group.entries} onSelect={onSelect} />
        </section>
      ))}
      {groups.length > MAX_DAYS ? (
        <p className="mt-5 text-center text-[13px] text-muted-foreground">
          최근 {MAX_DAYS}일치만 보여드려요. 낱말이나 종류로 좁혀 보세요.
        </p>
      ) : null}
    </div>
  )
}
