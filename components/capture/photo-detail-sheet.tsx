'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import { FrameSheet } from '@/components/shell/frame-sheet'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ANGLE_LABEL } from '@/lib/content'
import { dayLabel, relativeDayLabel } from '@/lib/dates'
import { useApp } from '@/lib/store'
import type { OralPhoto } from '@/lib/types'
import { tr } from '@/lib/i18n'

export function PhotoDetailSheet({
  photo,
  open,
  onClose,
}: {
  photo: OralPhoto
  open: boolean
  onClose: () => void
}) {
  const { actions } = useApp()
  const [score, setScore] = useState(photo.score ?? 70)
  const [note, setNote] = useState(photo.note ?? '')
  const [confirming, setConfirming] = useState(false)

  const saveScore = () => {
    actions.updatePhoto(photo.id, { score })
    toast.success(tr("구강 상태 점수를 저장했어요"), { description: tr("{0}점으로 기록했어요.", [score]) })
  }

  const saveNote = () => {
    actions.updatePhoto(photo.id, { note })
    toast.success(tr("메모를 저장했어요"))
  }

  const remove = () => {
    actions.removePhoto(photo.id)
    toast(tr("사진을 삭제했어요"))
    onClose()
  }

  return (
    <FrameSheet
      open={open}
      onClose={onClose}
      title={tr("구강 사진")}
      description={`${dayLabel(photo.date)} · ${relativeDayLabel(photo.date)}`}
    >
      
      <div className="space-y-5">
        
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={tr("{0} {1} 구강 사진", [dayLabel(photo.date), ANGLE_LABEL[photo.angle]])}
          className="aspect-[4/3] w-full rounded-[1.4rem] bg-muted object-cover"
        />

        <div className="flex items-center gap-2">
          
          <span className="rounded-full bg-secondary px-3 py-1.5 text-[11.5px] font-semibold text-sage-700">
            
            {ANGLE_LABEL[photo.angle]}
          </span>
          {typeof photo.score === 'number' && (
            <span className="rounded-full bg-muted px-3 py-1.5 text-[11.5px] font-semibold text-foreground tabular-nums">{tr("저장된 점수 {0}점", [photo.score])}</span>
          )}
        </div>

        <div className="rounded-[1.4rem] border border-border/80 bg-background p-4">
          
          <div className="flex items-center justify-between gap-3">
            
            <label htmlFor="photo-score" className="text-[12.5px] font-semibold text-foreground">
              {tr("내가 느낀 구강 상태")}</label>
            <span className="font-serif text-[24px] leading-none text-forest tabular-nums">
              
              {score}
              <span className="ml-0.5 font-sans text-[11px] font-medium text-muted-foreground">
                
                / 100
              </span>
            </span>
          </div>
          <input
            id="photo-score"
            type="range"
            min={0}
            max={100}
            step={1}
            value={score}
            onChange={(event) => setScore(Number(event.target.value))}
            className="mt-3 h-2 w-full cursor-pointer accent-[var(--primary)]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
            
            <span>{tr("주의가 필요해요")}</span>
            <span>{tr("보통")}</span>
            <span>{tr("건강해 보여요")}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={saveScore}
            className="mt-3 h-10 w-full rounded-full text-[12.5px] font-semibold"
          >
            {tr("점수 저장하기")}</Button>
        </div>

        <div>
          
          <label htmlFor="photo-note" className="text-[12.5px] font-semibold text-foreground">
            {tr("메모")}</label>
          <Textarea
            id="photo-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={200}
            placeholder={tr("예: 왼쪽 어금니 잇몸이 예전보다 분홍빛이에요.")}
            className="mt-2 min-h-20"
          />
          <Button
            type="button"
            variant="outline"
            onClick={saveNote}
            className="mt-2.5 h-10 w-full rounded-full text-[12.5px] font-semibold"
          >
            {tr("메모 저장하기")}</Button>
        </div>

        {confirming ? (
          <div className="rounded-[1.4rem] bg-clay-soft p-4">
            
            <p className="text-[13px] font-bold text-clay">{tr("이 사진을 삭제할까요?")}</p>
            <p className="mt-1 text-[12px] leading-relaxed text-clay/85">
              {tr("삭제한 사진은 되돌릴 수 없어요.")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirming(false)}
                className="h-10 rounded-full bg-card text-[12.5px] font-semibold"
              >
                {tr("취소")}</Button>
              <Button
                type="button"
                onClick={remove}
                className="h-10 rounded-full bg-clay text-[12.5px] font-semibold text-cream hover:bg-clay/90"
              >
                {tr("삭제")}</Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[12.5px] font-semibold text-clay transition hover:bg-clay-soft"
          >
            
            <Trash2 className="size-4" aria-hidden="true" />{tr("사진 삭제")}</button>
        )}
      </div>
    </FrameSheet>
  )
}
