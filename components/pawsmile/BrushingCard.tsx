'use client'

import { ArrowRight, Check, Clock, Pencil, Timer } from 'lucide-react'
import { useState } from 'react'
import { formatTimeLabel, isValidTimeKey, todayKey } from '@/lib/pawsmile/date'
import { sessionsFor } from '@/lib/pawsmile/selectors'
import { playChime } from '@/lib/pawsmile/sound'
import { josa } from '@/lib/pawsmile/korean'
import { usePawsmile } from '@/lib/pawsmile/store'
import { ToothIcon } from './Brand'
import { Button, ButtonLink } from './Button'
import { Sheet } from './Sheet'

export function BrushingCard() {
  const { data, activePetId, activePet, addBrushSession, notify, updateSettings } = usePawsmile()
  const [timeOpen, setTimeOpen] = useState(false)
  const [draftTime, setDraftTime] = useState(data.settings.brushTime)
  const today = todayKey()
  const sessions = sessionsFor(data, activePetId)
    .filter((session) => session.date === today)
    .sort((a, b) => a.time.localeCompare(b.time))
  const done = sessions.length > 0
  const last = sessions[sessions.length - 1]
  const petLabel = activePet?.name.trim() || '우리 아이'

  const recordNow = () => {
    addBrushSession({ durationSec: 0, manual: true })
    notify('오늘의 양치를 기록했어요.')
    if (data.settings.soundEnabled) {
      playChime()
      if (typeof navigator.vibrate === 'function') navigator.vibrate(35)
    }
  }

  return (
    <>
    <section
      aria-labelledby="today-brush-heading"
      className="relative mt-6 overflow-hidden rounded-[26px] bg-primary px-5 pb-5 pt-5 text-primary-foreground shadow-[0_20px_44px_-24px_rgba(54,92,72,0.75)]"
    >
      <ToothIcon className="pointer-events-none absolute -bottom-8 -right-5 h-40 w-40 text-white/[0.055]" />

      <div className="relative flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-primary-foreground/90">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
            <ToothIcon className="h-[15px] w-[15px] text-white" />
          </span>
          오늘의 양치
        </span>
        <button
          type="button"
          aria-label="양치 시간 변경"
          onClick={() => { setDraftTime(data.settings.brushTime); setTimeOpen(true) }}
          className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 px-2.5 py-1 text-[12px] font-medium text-primary-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {formatTimeLabel(data.settings.brushTime)}
          <Pencil className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      <div className="relative mt-4">
        {done ? (
          <>
            <h2
              id="today-brush-heading"
              className="text-balance text-[21px] font-bold leading-snug tracking-[-0.03em]"
            >
              오늘의 양치를 마쳤어요
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-primary-foreground/90">
              {last ? `${formatTimeLabel(last.time)}에 완료했어요. 오늘 ${sessions.length}번 기록됐어요.` : '오늘도 작은 습관을 채웠어요.'}
            </p>
          </>
        ) : (
          <>
            <h2
              id="today-brush-heading"
              className="text-balance text-[21px] font-bold leading-snug tracking-[-0.03em]"
            >
              오늘의 양치는 아직이에요
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-primary-foreground/90">
              {josa(petLabel, '과', '와')} 2분, 천천히 시작해 볼까요?
            </p>
          </>
        )}
      </div>

      <ButtonLink
        href="/brush"
        variant="oat"
        size="lg"
        className="relative mt-5 w-full justify-between pl-5 pr-4"
      >
        <span className="inline-flex items-center gap-2">
          <Timer className="h-[19px] w-[19px]" aria-hidden="true" />
          {done ? '한 번 더 양치하기' : '양치 시작하기'}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </ButtonLink>
      {!done ? (
        <button
          type="button"
          onClick={recordNow}
          className="pressable relative mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-[17px] border border-white/20 text-[14px] font-semibold text-primary-foreground"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          이미 양치했어요
        </button>
      ) : null}
    </section>
    <Sheet open={timeOpen} onClose={() => setTimeOpen(false)} title="양치 시간 변경"
      description="매일 양치할 시간을 설정해요."
      footer={
        <div className="flex gap-2.5">
          <Button variant="outline" className="flex-1" onClick={() => setTimeOpen(false)}>취소</Button>
          <Button className="flex-1" disabled={!isValidTimeKey(draftTime)} onClick={() => {
            if (!isValidTimeKey(draftTime)) return
            updateSettings({ brushTime: draftTime })
            setTimeOpen(false)
            notify('양치 시간을 변경했어요.')
          }}>저장</Button>
        </div>
      }
    >
      <label htmlFor="home-brush-time" className="block text-[13px] font-semibold text-foreground">기본 양치 시간</label>
      <input id="home-brush-time" type="time" value={draftTime} onChange={(event) => setDraftTime(event.target.value)}
        className="mt-2 min-h-12 w-full rounded-[14px] border border-line bg-background px-3 text-[17px] font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15" />
    </Sheet>
    </>
  )
}
