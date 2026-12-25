'use client'

import { Camera } from 'lucide-react'
import type { ReactNode } from 'react'
import { ToothIcon } from '@/components/pawsmile/Brand'
import { formatTimeLabel } from '@/lib/pawsmile/date'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import { getRecordPresentation, type RecordTone } from '@/lib/pawsmile/records'
import type { TimelineEntry } from '@/lib/pawsmile/selectors'
import { cn } from '@/lib/utils'
import { RecordTypeIcon } from './recordIcons'

const TONE_DOT: Record<RecordTone, string> = {
  good: 'bg-garden',
  neutral: 'bg-accent',
  concern: 'bg-clay',
}

const TONE_ICON: Record<RecordTone, string> = {
  good: 'bg-sage-soft text-primary',
  neutral: 'bg-oat-soft text-[#967048]',
  concern: 'bg-clay-soft text-clay',
}

export function describeTimelineEntry(entry: TimelineEntry): {
  typeLabel: string
  title: string
  detail: string
  tone: RecordTone
  icon: ReactNode
  photo?: TimelineEntry['photo']
} {
  if (entry.kind === 'brush' && entry.session) {
    const session = entry.session
    return {
      typeLabel: '양치',
      title: session.manual ? '양치를 기록했어요' : '양치를 마쳤어요',
      detail: session.manual
        ? '직접 남긴 양치 기록이에요.'
        : `${Math.max(1, Math.round(session.durationSec / 60))}분 타이머 완료 · 스마일 가든에 기록됨`,
      tone: 'good',
      icon: <ToothIcon className="h-[17px] w-[17px]" />,
    }
  }

  if (entry.kind === 'photo' && entry.photo) {
    const photo = entry.photo
    return {
      typeLabel: '미소 사진',
      title: `${SMILE_ANGLE_LABELS[photo.angle]} 사진을 남겼어요`,
      detail: photo.note || '촬영 화면에서 언제든 다시 볼 수 있어요.',
      tone: 'good',
      icon: <Camera className="h-[16px] w-[16px]" aria-hidden="true" />,
      photo,
    }
  }

  if (entry.record) {
    const presentation = getRecordPresentation(entry.record)
    return {
      typeLabel: presentation.typeLabel,
      title: presentation.title,
      detail: presentation.detail,
      tone: presentation.tone,
      icon: <RecordTypeIcon type={entry.record.type} className="h-[16px] w-[16px]" />,
    }
  }

  return {
    typeLabel: '기록',
    title: '기록',
    detail: '',
    tone: 'neutral',
    icon: null,
  }
}

export function DiaryTimeline({
  entries,
  onSelect,
}: {
  entries: TimelineEntry[]
  onSelect: (entry: TimelineEntry) => void
}) {
  return (
    <ol className="mt-5 space-y-3">
      {entries.map((entry, index) => {
        const info = describeTimelineEntry(entry)
        const isLast = index === entries.length - 1
        return (
          <li key={`${entry.kind}-${entry.id}`} className="flex gap-2.5">
            <span className="relative flex w-4 shrink-0 justify-center" aria-hidden="true">
              {!isLast ? (
                <span className="absolute bottom-[-16px] top-5 w-px bg-line" />
              ) : null}
              <span
                className={cn(
                  'relative z-10 mt-[22px] h-2.5 w-2.5 rounded-full ring-4 ring-background',
                  TONE_DOT[info.tone],
                )}
              />
            </span>
            <button
              type="button"
              onClick={() => onSelect(entry)}
              aria-label={`${info.typeLabel} 기록 자세히 보기`}
              className="pressable min-w-0 flex-1 rounded-[20px] border border-line bg-card p-4 text-left shadow-[0_1px_2px_rgba(36,55,44,0.03)] hover:bg-card"
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    TONE_ICON[info.tone],
                  )}
                >
                  {info.icon}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-muted-foreground">
                  {info.typeLabel}
                </span>
                <span className="shrink-0 text-[12px] tabular text-muted-foreground">
                  {formatTimeLabel(entry.time)}
                </span>
              </span>
              <span className="mt-2.5 block text-pretty text-[15px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                {info.title}
              </span>
              {info.detail ? (
                <span className="mt-1 block whitespace-pre-line text-pretty text-[14px] leading-relaxed text-muted-foreground">
                  {info.detail}
                </span>
              ) : null}
              {info.photo ? (
                <img
                  src={info.photo.dataUrl}
                  alt={`${SMILE_ANGLE_LABELS[info.photo.angle]} 촬영 사진`}
                  className="mt-3 h-[108px] w-[108px] rounded-[16px] object-cover"
                />
              ) : null}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
