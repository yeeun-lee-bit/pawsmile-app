'use client'

import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { formatMonthDay, formatTimeLabel } from '@/lib/pawsmile/date'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import type { SmileAngle, SmilePhoto } from '@/lib/pawsmile/types'
import { cn } from '@/lib/utils'

/** 두 장 이상 모여 비교할 수 있는 촬영 부위 */
export function anglesToCompare(photos: SmilePhoto[]): SmileAngle[] {
  return (Object.keys(SMILE_ANGLE_LABELS) as SmileAngle[]).filter(
    (angle) => photos.filter((photo) => photo.angle === angle).length >= 2,
  )
}

function photoOptionLabel(photo: SmilePhoto): string {
  return `${formatMonthDay(photo.date)} ${formatTimeLabel(photo.time)}`
}

export function PhotoCompare({ photos: allPhotos }: { photos: SmilePhoto[] }) {
  const angles = anglesToCompare(allPhotos)
  const [angleChoice, setAngleChoice] = useState<SmileAngle | null>(null)
  const angle = angleChoice && angles.includes(angleChoice) ? angleChoice : angles[0]
  const photos = allPhotos.filter((photo) => photo.angle === angle)
  const [afterChoice, setAfterChoice] = useState('')
  const [beforeChoice, setBeforeChoice] = useState('')
  const [slider, setSlider] = useState(50)

  if (photos.length < 2) return null

  const after = photos.find((photo) => photo.id === afterChoice) ?? photos[0]
  const before =
    photos.find((photo) => photo.id === beforeChoice && photo.id !== after.id) ??
    photos.find((photo) => photo.id !== after.id) ??
    photos[0]

  if (after.id === before.id) return null

  const selectClass =
    'min-h-11 w-full appearance-none truncate rounded-[15px] border border-line bg-card py-2.5 pl-3.5 pr-9 text-[13px] font-medium text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15'

  return (
    <div>
      <div role="group" aria-label="비교할 부위" className="mb-3 flex flex-wrap gap-2">
        {angles.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === angle}
            onClick={() => setAngleChoice(item)}
            className={cn(
              'pressable min-h-11 rounded-full border px-4 text-[13px] font-semibold transition-colors',
              item === angle
                ? 'border-primary bg-sage-soft text-primary'
                : 'border-line bg-card text-muted-foreground',
            )}
          >
            {SMILE_ANGLE_LABELS[item]} 비교
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <label className="block">
          <span className="mb-1.5 block px-1 text-[12px] font-semibold text-muted-foreground">
            이전 사진
          </span>
          <span className="relative block">
            <select
              aria-label="이전 사진 선택"
              value={before.id}
              onChange={(event) => setBeforeChoice(event.target.value)}
              className={selectClass}
            >
              {photos.map((photo) => (
                <option key={photo.id} value={photo.id} disabled={photo.id === after.id}>
                  {photoOptionLabel(photo)}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block px-1 text-[12px] font-semibold text-muted-foreground">
            최근 사진
          </span>
          <span className="relative block">
            <select
              aria-label="최근 사진 선택"
              value={after.id}
              onChange={(event) => setAfterChoice(event.target.value)}
              className={selectClass}
            >
              {photos.map((photo) => (
                <option key={photo.id} value={photo.id} disabled={photo.id === before.id}>
                  {photoOptionLabel(photo)}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </span>
        </label>
      </div>

      <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-muted">
        <img
          src={after.dataUrl}
          alt={`최근 사진: ${photoOptionLabel(after)}`}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}
        >
          <img
            src={before.dataUrl}
            alt={`이전 사진: ${photoOptionLabel(before)}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white/90 shadow-[0_0_10px_rgba(36,55,44,0.25)]"
          style={{ left: `${slider}%` }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary shadow-[0_6px_18px_rgba(36,55,44,0.22)]">
            <ChevronLeft className="h-4 w-4" />
            <ChevronRight className="-ml-1 h-4 w-4" />
          </span>
        </span>
      </div>

      <label className="mt-3 block">
        <span className="sr-only">이전 사진과 최근 사진 비교 위치</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={slider}
          onChange={(event) => setSlider(Number(event.target.value))}
          className="h-11 w-full cursor-ew-resize"
          style={{ accentColor: 'var(--primary)' }}
        />
      </label>
      <div className="-mt-2 flex items-center justify-between px-1 text-[12px] text-muted-foreground">
        <span>이전 · {photoOptionLabel(before)}</span>
        <span>최근 · {photoOptionLabel(after)}</span>
      </div>
    </div>
  )
}
