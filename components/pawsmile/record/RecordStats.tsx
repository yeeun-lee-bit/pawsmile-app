'use client'

import Link from 'next/link'
import { Camera, ChevronRight, FileText, Scale, Sparkles } from 'lucide-react'
import { Button, ButtonLink } from '@/components/pawsmile/Button'
import { formatDotDate, formatMonthDay, todayKey } from '@/lib/pawsmile/date'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import { getRecordPresentation, type RecordTone } from '@/lib/pawsmile/records'
import {
  getBestStreak,
  getBrushedDates,
  getBrushingRate,
  getLatestRecordsByType,
  getLatestWeight,
  getSortedSmilePhotos,
  getStreak,
  getWeightSeries,
  recordsFor,
  sessionsFor,
  type BrushingRate,
} from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'
import type { AddType } from './AddRecordSheet'
import { RecordTypeIcon } from './recordIcons'
import { WeightChart } from './WeightChart'

const CARD_CLASS =
  'rounded-[24px] border border-line bg-card p-5 shadow-[0_1px_2px_rgba(36,55,44,0.03),0_16px_38px_-30px_rgba(36,55,44,0.24)]'

const ICON_TONE: Record<RecordTone, string> = {
  good: 'bg-sage-soft text-primary',
  neutral: 'bg-oat-soft text-[#967048]',
  concern: 'bg-clay-soft text-clay',
}

function RateBlock({
  label,
  rate,
  hasSessions,
}: {
  label: string
  rate: BrushingRate
  hasSessions: boolean
}) {
  return (
    <div className="rounded-[18px] bg-background/80 p-3.5 ring-1 ring-line/70">
      <p className="text-[12px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-1.5 flex items-baseline gap-1">
        <span className="tabular text-[28px] font-bold leading-none tracking-[-0.04em] text-foreground">
          {hasSessions ? rate.rate : 0}
        </span>
        <span className="text-[13px] font-semibold text-muted-foreground">%</span>
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label={`${label} 양치 실천율`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={hasSessions ? rate.rate : 0}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${hasSessions ? rate.rate : 0}%` }}
        />
      </div>
      <p className="mt-2 text-[12px] text-muted-foreground">
        {hasSessions ? `${rate.done}일 / ${rate.total}일` : '아직 양치 기록이 없어요'}
      </p>
    </div>
  )
}

export function RecordStats({ onQuickAdd }: { onQuickAdd: (type: AddType) => void }) {
  const { data, activePet, activePetId } = usePawsmile()
  const today = todayKey()

  const rate7 = getBrushingRate(data, activePetId, 7, today)
  const rate30 = getBrushingRate(data, activePetId, 30, today)
  const brushedDates = getBrushedDates(data, activePetId)
  const currentStreak = getStreak(brushedDates, today)
  const bestStreak = getBestStreak(brushedDates)
  const totalSessions = sessionsFor(data, activePetId).length

  const weightSeries = getWeightSeries(data, activePetId)
  const latestWeight = getLatestWeight(data, activePet)
  const firstWeight = weightSeries[0] ?? null
  const latestRecordedWeight = weightSeries[weightSeries.length - 1] ?? null
  const weightChange =
    weightSeries.length >= 2 && firstWeight && latestRecordedWeight
      ? Math.round((latestRecordedWeight.kg - firstWeight.kg) * 10) / 10
      : null

  const latestObservations = getLatestRecordsByType(data, activePetId, ['oral', 'tartar', 'gum', 'breath'])
  const observationItems = (['oral', 'tartar', 'gum', 'breath'] as const)
    .map((type) => latestObservations[type])
    .filter((record): record is NonNullable<typeof record> => Boolean(record))

  const visits = recordsFor(data, activePetId)
    .filter((record) => record.type === 'vet')
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))

  const photos = [...getSortedSmilePhotos(data, activePetId)].reverse().slice(0, 4)

  return (
    <div className="mt-5 space-y-4">
      <section aria-labelledby="stats-brushing-heading" className={CARD_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <h3 id="stats-brushing-heading" className="text-[16px] font-bold tracking-[-0.02em] text-foreground">
            양치 리듬
          </h3>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
            연속 {currentStreak}일
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <RateBlock label="최근 7일" rate={rate7} hasSessions={totalSessions > 0} />
          <RateBlock label="최근 30일" rate={rate30} hasSessions={totalSessions > 0} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3.5 text-[13px] text-muted-foreground">
          <span>
            최고 연속 <strong className="font-semibold text-foreground">{bestStreak}일</strong>
          </span>
          <span>
            총 양치 <strong className="font-semibold text-foreground">{totalSessions}회</strong>
          </span>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground/90">
          양치를 기록한 날을 기준으로, 기록을 시작한 날부터 계산해요.
        </p>
      </section>

      <section aria-labelledby="stats-weight-heading" className={CARD_CLASS}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="stats-weight-heading" className="text-[16px] font-bold tracking-[-0.02em] text-foreground">
              몸무게 변화
            </h3>
            {latestWeight ? (
              <>
                <p className="mt-2 flex items-baseline gap-1">
                  <span className="tabular text-[27px] font-bold leading-none tracking-[-0.04em] text-foreground">
                    {latestWeight.kg}
                  </span>
                  <span className="text-[14px] font-semibold text-muted-foreground">kg</span>
                </p>
                <p className="mt-1.5 text-[12px] text-muted-foreground">
                  {latestWeight.source === 'record' && latestWeight.date
                    ? `${formatMonthDay(latestWeight.date)} 기록`
                    : '프로필에 등록된 몸무게예요'}
                  {weightChange !== null
                    ? ` · 첫 기록 대비 ${weightChange > 0 ? '+' : ''}${weightChange} kg`
                    : ''}
                </p>
              </>
            ) : (
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                아직 몸무게 기록이 없어요.
              </p>
            )}
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-soft text-primary">
            <Scale className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
        </div>

        {weightSeries.length >= 2 ? (
          <>
            <WeightChart points={weightSeries} />
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground/90">
              점점 달라지는 몸무게를 그래프로 확인해 보세요.
            </p>
          </>
        ) : (
          <div className="mt-4 rounded-[18px] bg-background/80 px-4 py-3.5 ring-1 ring-line/70">
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {weightSeries.length === 1
                ? '기록이 2개 이상 모이면 변화를 그래프로 보여드려요.'
                : '몸무게를 기록하면 변화를 그래프로 보여드려요.'}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => onQuickAdd('weight')}
            >
              몸무게 기록하기
            </Button>
          </div>
        )}
      </section>

      <section aria-labelledby="stats-oral-heading" className={CARD_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <h3 id="stats-oral-heading" className="text-[16px] font-bold tracking-[-0.02em] text-foreground">
            최근 구강 관찰
          </h3>
          {observationItems.length > 0 ? (
            <span className="text-[12px] text-muted-foreground">가장 최근 기록</span>
          ) : null}
        </div>
        {observationItems.length === 0 ? (
          <div className="mt-4 rounded-[18px] bg-background/80 px-4 py-3.5 ring-1 ring-line/70">
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              구강 상태, 치석, 잇몸, 입 냄새를 기록하면 이곳에 최근 관찰이 모여요.
            </p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => onQuickAdd('oral')}>
              구강 상태 기록하기
            </Button>
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {observationItems.map((record) => {
              const presentation = getRecordPresentation(record)
              return (
                <li
                  key={record.id}
                  className="flex items-center gap-3 rounded-[16px] bg-background/80 px-3.5 py-3 ring-1 ring-line/70"
                >
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                      ICON_TONE[presentation.tone],
                    )}
                  >
                    <RecordTypeIcon type={record.type} className="h-[16px] w-[16px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] text-muted-foreground">
                      {presentation.typeLabel} · {formatDotDate(record.date)}
                    </span>
                    <span className="mt-0.5 block truncate text-[14px] font-semibold text-foreground">
                      {presentation.title}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="stats-visit-heading" className={CARD_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <h3 id="stats-visit-heading" className="text-[16px] font-bold tracking-[-0.02em] text-foreground">
            동물병원 방문 이력
          </h3>
          {visits.length > 0 ? (
            <span className="text-[12px] text-muted-foreground">총 {visits.length}회</span>
          ) : null}
        </div>
        {visits.length > 0 ? (
          <ul className="mt-3 divide-y divide-line/80">
            {visits.slice(0, 10).map((record) => (
              <li key={record.id} className="py-3">
                <span className="block text-[12px] text-muted-foreground">{formatDotDate(record.date)}</span>
                <span className="mt-0.5 block text-[14px] font-semibold text-foreground">
                  {getRecordPresentation(record).title}
                </span>
                {record.detail ? (
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">
                    {record.detail}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            검진이나 스케일링으로 병원에 다녀왔다면 날짜와 내용을 남겨 보세요.
          </p>
        )}
        <Button variant="outline" size="sm" className="mt-3" onClick={() => onQuickAdd('vet')}>
          병원 방문 기록하기
        </Button>
      </section>

      <section aria-labelledby="stats-photo-heading" className={CARD_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <h3 id="stats-photo-heading" className="text-[16px] font-bold tracking-[-0.02em] text-foreground">
            사진 기록
          </h3>
          <Link
            href="/check"
            className="pressable inline-flex min-h-11 items-center gap-0.5 rounded-full px-1 text-[13px] font-semibold text-primary"
          >
            촬영 가기
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        {photos.length === 0 ? (
          <div className="mt-2 rounded-[18px] bg-background/80 px-4 py-4 ring-1 ring-line/70">
            <span className="flex items-center gap-2 text-[14px] font-semibold text-foreground">
              <Camera className="h-4 w-4 text-primary" aria-hidden="true" />
              아직 촬영한 사진이 없어요
            </span>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              같은 각도로 꾸준히 찍어두면 변화를 비교하기 좋아요.
            </p>
            <ButtonLink href="/check" variant="outline" size="sm" className="mt-3">
              스마일 체크 시작하기
            </ButtonLink>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {photos.map((photo) => (
              <Link
                key={photo.id}
                href="/check"
                aria-label={`${formatMonthDay(photo.date)} ${SMILE_ANGLE_LABELS[photo.angle]} 사진 보기`}
                className="pressable relative block aspect-square overflow-hidden rounded-[16px] bg-muted"
              >
                <img src={photo.dataUrl} alt="" className="h-full w-full object-cover" />
              </Link>
            ))}
          </div>
        )}
      </section>

      <Link
        href="/report"
        className="pressable flex min-h-[84px] items-center gap-3 rounded-[24px] bg-oat-soft px-4 py-4"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-primary">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-foreground">건강 리포트</span>
          <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">
            수의사에게 보여줄 기록을 한 장으로 정리해요
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
      </Link>
    </div>
  )
}
