'use client'

import { useSearchParams } from 'next/navigation'
import { NotebookPen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/pawsmile/Button'
import { PetChip } from '@/components/pawsmile/PetChip'
import { ConfirmSheet, Sheet } from '@/components/pawsmile/Sheet'
import {
  addDays,
  daysInMonth,
  formatDateWithWeekday,
  formatFullDate,
  formatTimeLabel,
  fromDateKey,
  isValidDateKey,
  toDateKey,
  todayKey,
} from '@/lib/pawsmile/date'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import {
  getCalendarMarkedDates,
  getDayEntries,
  type TimelineEntry,
} from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import type { HealthRecord } from '@/lib/pawsmile/types'
import { cn } from '@/lib/utils'
import { AddRecordSheet, type AddType } from './AddRecordSheet'
import { DiaryTimeline, describeTimelineEntry } from './DiaryTimeline'
import { RecordCalendar, type CalendarMode } from './RecordCalendar'
import { RecordSearch } from './RecordSearch'
import { RecordStats } from './RecordStats'

type TabKey = 'diary' | 'stats' | 'search'

const QUICK_ADDS: { type: AddType; label: string }[] = [
  { type: 'oral', label: '구강 상태' },
  { type: 'breath', label: '입 냄새' },
  { type: 'note', label: '건강 메모' },
]

export function RecordClient() {
  const {
    data,
    activePet,
    activePetId,
    deleteRecord,
    deleteBrushSession,
    deleteSmilePhoto,
    notify,
  } = usePawsmile()
  const today = useMemo(() => todayKey(), [])
  const petLabel = activePet?.name.trim() || '우리 아이'

  // 스마일 가든에서 고른 날짜로 바로 열 수 있다. (/record?date=YYYY-MM-DD)
  const requested = useSearchParams().get('date')
  const initialDate = isValidDateKey(requested) && requested <= today ? requested : today
  const [viewDate, setViewDate] = useState(initialDate)
  const [selectedDate, setSelectedDate] = useState(initialDate)
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('week')
  const [tab, setTab] = useState<TabKey>('diary')
  const [addOpen, setAddOpen] = useState(false)
  const [addType, setAddType] = useState<AddType | undefined>(undefined)
  const [editing, setEditing] = useState<HealthRecord | null>(null)
  const [detailEntry, setDetailEntry] = useState<TimelineEntry | null>(null)
  const [pendingDelete, setPendingDelete] = useState<TimelineEntry | null>(null)

  const markedDates = useMemo(
    () => getCalendarMarkedDates(data, activePetId),
    [data, activePetId],
  )
  const entries = useMemo(
    () => getDayEntries(data, activePetId, selectedDate),
    [data, activePetId, selectedDate],
  )

  const openAdd = (type?: AddType) => {
    setEditing(null)
    setAddType(type)
    setAddOpen(true)
  }

  const closeAdd = () => {
    setAddOpen(false)
    setAddType(undefined)
    setEditing(null)
  }

  const handleSelectDate = (key: string) => {
    setSelectedDate(key)
    setViewDate(key)
  }

  const handleModeChange = (mode: CalendarMode) => {
    setCalendarMode(mode)
    setViewDate(selectedDate)
  }

  const handleNavigate = (delta: number) => {
    if (calendarMode === 'week') {
      const nextView = addDays(viewDate, 7 * delta)
      const nextSelected = addDays(selectedDate, 7 * delta)
      setViewDate(nextView)
      setSelectedDate(nextSelected > today ? today : nextSelected)
      return
    }
    const base = fromDateKey(viewDate)
    const target = new Date(base.getFullYear(), base.getMonth() + delta, 1)
    const day = Math.min(base.getDate(), daysInMonth(target.getFullYear(), target.getMonth()))
    const nextView = toDateKey(new Date(target.getFullYear(), target.getMonth(), day))
    const baseSelected = fromDateKey(selectedDate)
    const selectedTarget = new Date(
      baseSelected.getFullYear(),
      baseSelected.getMonth() + delta,
      1,
    )
    const selectedDay = Math.min(
      baseSelected.getDate(),
      daysInMonth(selectedTarget.getFullYear(), selectedTarget.getMonth()),
    )
    const nextSelected = toDateKey(
      new Date(selectedTarget.getFullYear(), selectedTarget.getMonth(), selectedDay),
    )
    setViewDate(nextView)
    setSelectedDate(nextSelected > today ? today : nextSelected)
  }

  const confirmDelete = () => {
    if (!pendingDelete) return
    if (pendingDelete.kind === 'brush') {
      deleteBrushSession(pendingDelete.id)
    } else if (pendingDelete.kind === 'record') {
      deleteRecord(pendingDelete.id)
    } else {
      deleteSmilePhoto(pendingDelete.id)
    }
    setPendingDelete(null)
    notify('기록을 삭제했어요.')
  }

  const detailInfo = detailEntry ? describeTimelineEntry(detailEntry) : null
  const dayLabel =
    selectedDate === today ? '오늘의 기록' : selectedDate === addDays(today, -1) ? '어제의 기록' : '이 날의 기록'

  return (
    <div className="screen-enter px-5 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <header className="flex items-end justify-between gap-3 py-2">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">매일의 관찰</p>
          <h1 className="mt-1 font-sans font-semibold text-[28px] leading-[1.25] tracking-[-0.025em] text-foreground">
            기록
          </h1>
        </div>
        <PetChip className="mb-1.5" />
      </header>

      <div className="mt-3">
        <RecordCalendar
          viewDate={viewDate}
          selectedDate={selectedDate}
          mode={calendarMode}
          markedDates={markedDates}
          today={today}
          onModeChange={handleModeChange}
          onSelectDate={handleSelectDate}
          onNavigate={handleNavigate}
        />
      </div>

      <div className="mt-5 flex gap-6 border-b border-line" role="tablist" aria-label="기록 보기">
        {(
          [
            { key: 'diary', label: '일지' },
            { key: 'stats', label: '통계' },
            { key: 'search', label: '찾기' },
          ] as { key: TabKey; label: string }[]
        ).map((item) => {
          const active = tab === item.key
          return (
            <button
              key={item.key}
              id={`record-tab-${item.key}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="record-panel"
              onClick={() => setTab(item.key)}
              className={cn(
                'pressable -mb-px min-h-11 border-b-2 px-1 pb-2.5 text-[15px] font-semibold transition-colors',
                active
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div
        id="record-panel"
        role="tabpanel"
        aria-labelledby={`record-tab-${tab}`}
        className="pt-4"
      >
        {tab === 'diary' ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-primary/90">{dayLabel}</p>
                <h2 className="mt-1 text-balance text-[19px] font-bold leading-snug tracking-[-0.025em] text-foreground">
                  {formatDateWithWeekday(selectedDate)}
                </h2>
              </div>
              <Button size="sm" className="shrink-0" onClick={() => openAdd()}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                기록 추가
              </Button>
            </div>

            {entries.length === 0 ? (
              <div className="mt-4 rounded-[24px] border border-dashed border-line bg-card/65 px-5 py-7 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-primary">
                  <NotebookPen className="h-[21px] w-[21px]" aria-hidden="true" />
                </span>
                <p className="mt-3 text-[15px] font-semibold text-foreground">
                  이 날의 기록이 아직 없어요
                </p>
                <p className="mx-auto mt-1.5 max-w-[264px] text-pretty text-[13px] leading-relaxed text-muted-foreground">
                  양치나 아이의 작은 변화를 남겨보세요. 한 줄의 기록이 쌓여 {petLabel}의 평소를
                  만들어요.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {QUICK_ADDS.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => openAdd(item.type)}
                      className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted"
                    >
                      <Plus className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {item.label}
                    </button>
                  ))}
                </div>
                <Button className="mt-4 w-full" onClick={() => openAdd()}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  기록 추가하기
                </Button>
              </div>
            ) : (
              <DiaryTimeline entries={entries} onSelect={(entry) => setDetailEntry(entry)} />
            )}
          </>
        ) : tab === 'stats' ? (
          <RecordStats onQuickAdd={(type) => openAdd(type)} />
        ) : (
          <RecordSearch today={today} onSelect={(entry) => setDetailEntry(entry)} />
        )}
      </div>

      <AddRecordSheet
        open={addOpen}
        onClose={closeAdd}
        date={selectedDate}
        initialType={addType}
        editing={editing}
      />

      <Sheet
        open={Boolean(detailEntry)}
        onClose={() => setDetailEntry(null)}
        title={detailInfo ? `${detailInfo.typeLabel} 기록` : '기록 자세히 보기'}
      >
        {detailEntry && detailInfo ? (
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-primary">
                {detailInfo.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-foreground">
                  {formatFullDate(detailEntry.date)}
                </span>
                <span className="mt-0.5 block text-[13px] text-muted-foreground">
                  {formatTimeLabel(detailEntry.time)}
                </span>
              </span>
            </div>

            {detailInfo.photo ? (
              <img
                src={detailInfo.photo.dataUrl}
                alt={`${SMILE_ANGLE_LABELS[detailInfo.photo.angle]} 촬영 사진`}
                className="mt-4 aspect-[4/3] w-full rounded-[20px] object-cover"
              />
            ) : null}

            <h3 className="mt-4 text-pretty text-[18px] font-bold leading-snug tracking-[-0.02em] text-foreground">
              {detailInfo.title}
            </h3>
            {detailInfo.detail ? (
              <p className="mt-2 whitespace-pre-line text-pretty text-[15px] leading-relaxed text-muted-foreground">
                {detailInfo.detail}
              </p>
            ) : null}

            {detailEntry.record ? (
              <Button
                variant="outline"
                className="mt-6 w-full"
                onClick={() => {
                  setEditing(detailEntry.record ?? null)
                  setAddOpen(true)
                  setDetailEntry(null)
                }}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                이 기록 수정
              </Button>
            ) : null}
            <Button
              variant="outline"
              className={cn('w-full border-clay/30 text-clay', detailEntry.record ? 'mt-2.5' : 'mt-6')}
              onClick={() => {
                setPendingDelete(detailEntry)
                setDetailEntry(null)
              }}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              이 기록 삭제
            </Button>
          </div>
        ) : null}
      </Sheet>

      <ConfirmSheet
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="이 기록을 삭제할까요?"
        description="삭제한 기록은 되돌릴 수 없어요."
        confirmLabel="삭제하기"
        cancelLabel="취소"
      />
    </div>
  )
}
