'use client'

import Link from 'next/link'
import { Camera, ChevronRight, Clock, Download, Lightbulb } from 'lucide-react'
import { formatMonthDay, formatTimeLabel, todayKey } from '@/lib/pawsmile/date'
import { timeWithRo } from '@/lib/pawsmile/korean'
import { pickTip, usualBrushTime } from '@/lib/pawsmile/habits'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import { isBrushedOn, latestSmilePhotoFor } from '@/lib/pawsmile/selectors'
import { shouldSuggestBackup } from '@/lib/pawsmile/storage'
import { usePawsmile } from '@/lib/pawsmile/store'

const ROW = 'pressable flex min-h-[68px] items-center gap-3 px-4 py-3'

/** 홈 아래쪽의 다음 일정·최근 촬영·오늘의 팁. 모두 저장된 기록과 앱의 건강 글에서 가져온다. */
export function HomeCare() {
  const { data, activePet, activePetId, demoMode, updateSettings, notify } = usePawsmile()
  const today = todayKey()
  const photo = latestSmilePhotoFor(data, activePetId)
  const nextDay = isBrushedOn(data, activePetId, today) ? '내일' : '오늘'
  const { article: tip, reason } = pickTip(data, activePet, today)
  const usualTime = usualBrushTime(data, activePetId, today)

  return (
    <section aria-labelledby="home-care-heading" className="mt-6 pb-4">
      <h2
        id="home-care-heading"
        className="px-0.5 font-sans font-semibold text-[22px] leading-[1.3] tracking-[-0.03em] text-foreground"
      >
        오늘의 구강관리
      </h2>
      <div className="mt-3 overflow-hidden rounded-[24px] border border-line bg-card">
        <Link href="/settings" className={ROW}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-sage-soft text-primary">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] text-muted-foreground">다음 양치</span>
            <span className="mt-0.5 block text-[15px] font-semibold text-foreground">
              {nextDay} {formatTimeLabel(data.settings.brushTime)}
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Link>
        {usualTime ? (
          <div className="flex items-center gap-3 border-t border-line/80 bg-sage-soft/50 py-2 pl-4 pr-2">
            <p className="min-w-0 flex-1 text-pretty text-[13px] leading-relaxed text-foreground">
              요즘은 {formatTimeLabel(usualTime)}쯤 양치하고 있어요.
            </p>
            <button
              type="button"
              onClick={() => {
                updateSettings({ brushTime: usualTime })
                notify(`양치 시간을 ${timeWithRo(formatTimeLabel(usualTime))} 바꿨어요.`)
              }}
              className="pressable min-h-11 shrink-0 rounded-full px-3 text-[13px] font-bold text-primary"
            >
              이 시간으로 맞추기
            </button>
          </div>
        ) : null}
        {!demoMode && shouldSuggestBackup(data, today) ? (
          <Link href="/settings" className={`${ROW} border-t border-line/80`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-oat-soft text-primary">
              <Download className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] text-muted-foreground">앱을 지우면 기록도 사라져요</span>
              <span className="mt-0.5 block text-[15px] font-semibold text-foreground">기록 백업해 두기</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
          </Link>
        ) : null}
        <Link href="/check" className={`${ROW} border-t border-line/80`}>
          {photo ? (
            <img src={photo.dataUrl} alt="" className="h-11 w-11 shrink-0 rounded-[14px] object-cover" />
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-oat-soft text-primary">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] text-muted-foreground">최근 촬영</span>
            <span className="mt-0.5 block truncate text-[15px] font-semibold text-foreground">
              {photo
                ? `${formatMonthDay(photo.date)} · ${SMILE_ANGLE_LABELS[photo.angle]}`
                : '첫 미소를 남겨보세요'}
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Link>
      </div>
      <Link
        href={`/health/${tip.slug}`}
        className="pressable mt-3 flex items-start gap-3 rounded-[22px] bg-oat-soft px-4 py-4"
      >
        <Lightbulb className="mt-0.5 h-[18px] w-[18px] shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-bold text-foreground">오늘의 구강관리 팁</span>
          <span className="mt-1.5 block text-pretty text-[14px] leading-relaxed text-foreground/85">
            {tip.tip}
          </span>
          {reason ? <span className="mt-1.5 block text-[12px] text-muted-foreground">{reason}</span> : null}
        </span>
      </Link>
    </section>
  )
}
