'use client'

import { CircleAlert, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/pawsmile/Button'
import { Sheet } from '@/components/pawsmile/Sheet'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import { PHOTO_ISSUE_TEXT, type PhotoIssue } from '@/lib/pawsmile/photoQuality'
import { RECORD_OPTIONS, RECORD_TYPE_META, type RecordTone } from '@/lib/pawsmile/records'
import type { RecordType, SmileAngle } from '@/lib/pawsmile/types'
import { cn } from '@/lib/utils'

export interface PhotoDraft {
  dataUrl: string
  angle: SmileAngle
  source: 'camera' | 'album'
  /** 밝기·선명도 확인 결과. 저장을 막지 않고 안내만 한다. */
  issues: PhotoIssue[]
}

export interface DraftObservation {
  type: RecordType
  value: string
  tone: RecordTone
}

const OBSERVED: RecordType[] = ['breath', 'gum', 'tartar']

/** 저장 전 미리보기: 다시 찍거나, 메모와 보호자 관찰을 함께 남긴다. */
export function PhotoDraftSheet({
  draft,
  busy,
  onRetake,
  onCancel,
  onSave,
}: {
  draft: PhotoDraft
  busy: boolean
  onRetake: () => void
  onCancel: () => void
  onSave: (note: string, observations: DraftObservation[]) => void
}) {
  const [note, setNote] = useState('')
  const [observed, setObserved] = useState<Partial<Record<RecordType, DraftObservation>>>({})

  return (
    <Sheet
      open
      onClose={() => {
        if (!busy) onCancel()
      }}
      title={`${SMILE_ANGLE_LABELS[draft.angle]} 사진 확인`}
      description="흔들리지 않았는지 확인해 주세요. 저장하기 전에는 기록되지 않아요."
      footer={
        <div className="flex gap-2.5">
          <Button variant="outline" className="flex-1" disabled={busy} onClick={onRetake}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {draft.source === 'camera' ? '다시 찍기' : '다시 고르기'}
          </Button>
          <Button
            className="flex-1"
            disabled={busy}
            onClick={() =>
              onSave(
                note,
                Object.values(observed).filter((item): item is DraftObservation => Boolean(item)),
              )
            }
          >
            저장하기
          </Button>
        </div>
      }
    >
      <img
        src={draft.dataUrl}
        alt={`저장 전 ${SMILE_ANGLE_LABELS[draft.angle]} 사진 미리보기`}
        className="aspect-[4/3] w-full rounded-[20px] bg-muted object-contain"
      />
      {draft.issues.map((issue) => (
        <p
          key={issue}
          role="status"
          className="mt-2.5 flex items-start gap-2 rounded-[14px] bg-oat-soft px-3.5 py-3 text-[13px] leading-relaxed text-foreground"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#967048]" aria-hidden="true" />
          {PHOTO_ISSUE_TEXT[issue]}
        </p>
      ))}

      <label htmlFor="photo-note" className="mt-4 block px-0.5 text-[13px] font-semibold text-foreground">
        메모 <span className="font-normal text-muted-foreground">(선택)</span>
      </label>
      <textarea
        id="photo-note"
        rows={2}
        maxLength={300}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="예: 저녁 양치 후 촬영"
        className="mt-1.5 w-full resize-none rounded-[16px] border border-line bg-card px-4 py-3 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
      />

      <p className="mt-4 px-0.5 text-[13px] font-semibold text-foreground">
        함께 본 모습 <span className="font-normal text-muted-foreground">(선택)</span>
      </p>
      <div className="mt-2 space-y-3">
        {OBSERVED.map((type) => (
          <div key={type} role="group" aria-label={RECORD_TYPE_META[type].label}>
            <p className="px-0.5 text-[12px] text-muted-foreground">{RECORD_TYPE_META[type].label}</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(RECORD_OPTIONS[type] ?? []).map((option) => {
                const selected = observed[type]?.value === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setObserved((current) => ({
                        ...current,
                        [type]: selected ? undefined : { type, value: option.value, tone: option.tone },
                      }))
                    }
                    className={cn(
                      'pressable min-h-11 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-line bg-card text-muted-foreground',
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 px-0.5 text-[12px] leading-relaxed text-muted-foreground">
        고른 내용은 기록 탭의 오늘 일지에도 남아요. 사진이나 관찰만으로 질환을 판단하지 않아요.
      </p>
    </Sheet>
  )
}
