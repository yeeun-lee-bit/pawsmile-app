'use client'

import { Copy, FileText, Share2 } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { BrandMark } from '@/components/pawsmile/Brand'
import { Button, ButtonLink } from '@/components/pawsmile/Button'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { copyText } from '@/lib/pawsmile/clipboard'
import {
  formatFullDate,
  formatMonthDay,
  todayKey,
} from '@/lib/pawsmile/date'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import { isNativeApp, shareNativeText } from '@/lib/pawsmile/native'
import { buildHealthReport, formatReportText } from '@/lib/pawsmile/report'
import { smilesFor } from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'

const PERIODS = [7, 30, 90] as const

function ReportSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 border-t border-line/80 pt-5">
      <h3 className="text-[13px] font-bold tracking-[-0.01em] text-primary">{title}</h3>
      <div className="mt-2.5">{children}</div>
    </section>
  )
}

function ReportRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-[14px] leading-relaxed">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{children}</span>
    </div>
  )
}

export function ReportClient() {
  const { data, activePet, activePetId, notify } = usePawsmile()
  const today = useMemo(() => todayKey(), [])
  const [periodDays, setPeriodDays] = useState<number>(30)

  const report = useMemo(
    () => buildHealthReport(data, activePet, periodDays, today),
    [data, activePet, periodDays, today],
  )

  const periodPhotos = useMemo(() => {
    return smilesFor(data, activePetId)
      .filter((photo) => photo.date >= report.startDate && photo.date <= report.endDate)
      .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
      .slice(0, 3)
  }, [data, activePetId, report.startDate, report.endDate])

  const petLabel = activePet?.name.trim() || report.pet?.name || '우리 아이'
  const startYear = report.startDate.slice(0, 4)
  const endYear = report.endDate.slice(0, 4)
  const rangeLabel = `${formatFullDate(report.startDate)} – ${
    startYear === endYear ? formatMonthDay(report.endDate) : formatFullDate(report.endDate)
  }`
  const petInfo = report.pet
    ? [report.pet.breed, report.pet.age].filter(Boolean).join(' · ')
    : ''

  const latestWeight = report.weights.latest
  const weightHeadline = latestWeight
    ? `${latestWeight.kg} kg`
    : report.weights.profileWeight
      ? `${report.weights.profileWeight} kg`
      : '기록 없음'

  const handleShare = async () => {
    const text = formatReportText(report)
    if (isNativeApp()) {
      const result = await shareNativeText('PAWSMILE 건강 리포트', text)
      if (result !== 'failed') return
    }
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'PAWSMILE 건강 리포트', text })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    const copied = await copyText(text)
    notify(
      copied
        ? '공유 기능을 지원하지 않아 클립보드에 복사했어요.'
        : '공유하거나 복사하지 못했어요. 화면을 캡처해 보여주세요.',
    )
  }

  const handleCopy = async () => {
    const copied = await copyText(formatReportText(report))
    notify(
      copied
        ? '건강 리포트를 복사했어요. 진료 시 붙여넣어 보여주세요.'
        : '복사하지 못했어요. 화면을 캡처해 보여주세요.',
    )
  }

  return (
    <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
      <PageHeader title="건강 리포트" backHref="/record" />

      <div className="mt-5">
        <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">진료 전에 꺼내보는</p>
        <h1 className="mt-1.5 text-balance font-sans font-semibold text-[27px] leading-[1.4] tracking-[-0.025em] text-foreground">
          수의사 선생님께 보여드리는
          <br />
          {petLabel}의 기록
        </h1>
        <p className="mt-3 text-pretty text-[14px] leading-relaxed text-muted-foreground">
          보호자가 기록한 내용을 한 장으로 정리했어요. 진료 전에 보여주거나 복사해 전달해 보세요.
        </p>
      </div>

      <div
        className="mt-5 grid grid-cols-3 rounded-[16px] bg-muted p-1"
        role="group"
        aria-label="리포트 기간 선택"
      >
        {PERIODS.map((days) => (
          <button
            key={days}
            type="button"
            aria-pressed={periodDays === days}
            onClick={() => setPeriodDays(days)}
            className={cn(
              'pressable min-h-11 rounded-[12px] text-[13px] font-semibold transition-colors',
              periodDays === days
                ? 'bg-card text-foreground shadow-[0_2px_8px_rgba(36,55,44,0.08)]'
                : 'text-muted-foreground',
            )}
          >
            최근 {days}일
          </button>
        ))}
      </div>

      {!report.hasData ? (
        <>
          <div className="mt-5 rounded-[26px] border border-dashed border-line bg-card/70 px-5 py-9 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-primary">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-foreground">
              최근 {periodDays}일의 기록이 아직 없어요
            </h2>
            <p className="mx-auto mt-2 max-w-[280px] text-pretty text-[14px] leading-relaxed text-muted-foreground">
              양치, 구강 관찰, 몸무게, 병원 방문 기록이 쌓이면 이곳에 진료용 리포트가 정리돼요.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <ButtonLink href="/record" size="md" className="w-full">
                기록 추가하러 가기
              </ButtonLink>
              <ButtonLink href="/" variant="outline" size="md" className="w-full">
                홈으로 가기
              </ButtonLink>
            </div>
          </div>
          <p className="mt-4 px-2 text-center text-[12px] leading-relaxed text-muted-foreground">
            이 리포트는 보호자가 기록한 내용을 정리한 참고 자료이며, 의학적 진단이 아닙니다.
          </p>
        </>
      ) : (
        <>
          <article className="mt-5 rounded-[26px] border border-line bg-card px-5 pb-6 pt-5 shadow-[0_1px_2px_rgba(36,55,44,0.03),0_20px_50px_-34px_rgba(36,55,44,0.3)]">
            <header className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary/90">
                  PAWSMILE Health Report
                </p>
                <h2 className="mt-1.5 font-sans font-semibold text-[25px] leading-[1.3] tracking-[-0.03em] text-foreground">
                  {petLabel}
                </h2>
                {petInfo ? (
                  <p className="mt-1 text-[13px] text-muted-foreground">{petInfo}</p>
                ) : (
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {activePet ? '아이 정보가 아직 비어 있어요' : '등록된 아이 없이 기록한 내용이에요'}
                  </p>
                )}
              </div>
              <BrandMark className="h-10 w-10 shrink-0 rounded-[14px]" />
            </header>

            <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12px]">
              <span className="inline-flex items-center rounded-full bg-muted px-3 py-1.5 font-medium text-foreground/80">
                {rangeLabel}
              </span>
              <span className="inline-flex items-center rounded-full bg-oat-soft px-3 py-1.5 font-medium text-foreground/80">
                최근 {report.periodDays}일
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-[18px] bg-background/80 p-3.5 ring-1 ring-line/70">
                <p className="text-[12px] text-muted-foreground">양치한 날</p>
                <p className="mt-1.5 text-[19px] font-bold leading-none tracking-[-0.03em] text-foreground">
                  {report.brushing.done}
                  <span className="ml-1 text-[13px] font-semibold text-muted-foreground">
                    / {report.brushing.total}일
                  </span>
                </p>
              </div>
              <div className="rounded-[18px] bg-background/80 p-3.5 ring-1 ring-line/70">
                <p className="text-[12px] text-muted-foreground">실천율</p>
                <p className="mt-1.5 tabular text-[19px] font-bold leading-none tracking-[-0.03em] text-foreground">
                  {report.brushing.rate}
                  <span className="ml-0.5 text-[13px] font-semibold text-muted-foreground">%</span>
                </p>
              </div>
              <div className="rounded-[18px] bg-background/80 p-3.5 ring-1 ring-line/70">
                <p className="text-[12px] text-muted-foreground">양치 횟수</p>
                <p className="mt-1.5 text-[19px] font-bold leading-none tracking-[-0.03em] text-foreground">
                  {report.brushing.totalSessions}
                  <span className="ml-1 text-[13px] font-semibold text-muted-foreground">회</span>
                </p>
              </div>
              <div className="rounded-[18px] bg-background/80 p-3.5 ring-1 ring-line/70">
                <p className="text-[12px] text-muted-foreground">최근 몸무게</p>
                <p className="mt-1.5 tabular text-[19px] font-bold leading-none tracking-[-0.03em] text-foreground">
                  {weightHeadline}
                </p>
              </div>
            </div>

            <ReportSection title="양치">
              <ReportRow label="실천한 날">
                {report.brushing.done}일 / {report.brushing.total}일 ({report.brushing.rate}%)
              </ReportRow>
              <div
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-label="양치 실천율"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={report.brushing.rate}
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${report.brushing.rate}%` }}
                />
              </div>
              <div className="mt-2">
                <ReportRow label="현재 연속">
                  {report.brushing.currentStreak}일
                </ReportRow>
                <ReportRow label="최고 연속">
                  {report.brushing.bestStreak}일
                </ReportRow>
                <ReportRow label="기간 내 양치">
                  {report.brushing.totalSessions}회
                </ReportRow>
              </div>
            </ReportSection>

            <ReportSection title="몸무게">
              {latestWeight ? (
                <>
                  <ReportRow label="최근 측정">
                    {latestWeight.kg} kg ({formatMonthDay(latestWeight.date)})
                  </ReportRow>
                  {report.weights.change !== null && report.weights.first ? (
                    <ReportRow label="기간 변화">
                      {report.weights.change > 0 ? '+' : ''}
                      {report.weights.change} kg ({formatMonthDay(report.weights.first.date)} 기준)
                    </ReportRow>
                  ) : (
                    <ReportRow label="기간 변화">
                      기록이 2개 이상이면 계산돼요
                    </ReportRow>
                  )}
                </>
              ) : report.weights.profileWeight ? (
                <ReportRow label="등록된 몸무게">
                  {report.weights.profileWeight} kg (기간 내 측정 기록 없음)
                </ReportRow>
              ) : (
                <p className="text-[14px] leading-relaxed text-muted-foreground">
                  기간 내 몸무게 기록이 없어요.
                </p>
              )}
            </ReportSection>

            <ReportSection title="최근 구강 관찰">
              {report.observations.length === 0 ? (
                <p className="text-[14px] leading-relaxed text-muted-foreground">
                  기간 내 구강 관찰 기록이 없어요.
                </p>
              ) : (
                <ul className="space-y-3">
                  {report.observations.map((item) => (
                    <li key={item.type}>
                      <p className="text-[12px] text-muted-foreground">
                        {item.typeLabel} · {formatMonthDay(item.date)}
                      </p>
                      <p className="mt-0.5 text-[14px] font-medium leading-relaxed text-foreground">
                        {item.title}
                      </p>
                      {item.detail ? (
                        <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                          {item.detail}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </ReportSection>

            {report.visits.length > 0 || report.medications.length > 0 ? (
              <ReportSection title="병원 방문 · 치료">
                <ul className="space-y-3">
                  {report.visits.map((item) => (
                    <li key={item.id}>
                      <p className="text-[12px] text-muted-foreground">
                        병원 방문 · {formatMonthDay(item.date)}
                      </p>
                      <p className="mt-0.5 text-[14px] font-medium leading-relaxed text-foreground">
                        {item.title}
                      </p>
                      {item.detail ? (
                        <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                          {item.detail}
                        </p>
                      ) : null}
                    </li>
                  ))}
                  {report.medications.map((item) => (
                    <li key={item.id}>
                      <p className="text-[12px] text-muted-foreground">
                        치료·투약 · {formatMonthDay(item.date)}
                      </p>
                      <p className="mt-0.5 text-[14px] font-medium leading-relaxed text-foreground">
                        {item.title}
                      </p>
                      {item.detail ? (
                        <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                          {item.detail}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </ReportSection>
            ) : null}

            {report.notes.length > 0 ? (
              <ReportSection title="건강 메모">
                <ul className="space-y-2.5">
                  {report.notes.map((item) => (
                    <li key={item.id} className="flex gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] leading-relaxed text-foreground">
                          {item.detail}
                        </span>
                        <span className="mt-0.5 block text-[12px] text-muted-foreground">
                          {formatMonthDay(item.date)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </ReportSection>
            ) : null}

            <ReportSection title="구강 사진">
              {periodPhotos.length === 0 ? (
                <p className="text-[14px] leading-relaxed text-muted-foreground">
                  기간 내 촬영한 사진이 없어요.
                </p>
              ) : (
                <>
                  <p className="text-[13px] text-muted-foreground">
                    총 {report.photos.count}장 · 최근 {report.photos.latestDate ? formatMonthDay(report.photos.latestDate) : '-'}
                  </p>
                  <div className="mt-3 flex gap-2.5">
                    {periodPhotos.map((photo) => (
                      <img
                        key={photo.id}
                        src={photo.dataUrl}
                        alt={`${formatMonthDay(photo.date)} ${SMILE_ANGLE_LABELS[photo.angle]} 사진`}
                        className="h-[84px] w-[84px] rounded-[16px] object-cover"
                      />
                    ))}
                  </div>
                </>
              )}
            </ReportSection>

            <p className="mt-6 border-t border-line/80 pt-4 text-pretty text-[12px] leading-relaxed text-muted-foreground">
              이 리포트는 보호자가 기록한 내용을 정리한 참고 자료이며, 의학적 진단이 아닙니다.
              아이의 상태가 걱정된다면 수의사와 상담해 주세요.
            </p>
          </article>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Button size="md" onClick={handleShare}>
              <Share2 className="h-4 w-4" aria-hidden="true" />
              공유하기
            </Button>
            <Button variant="outline" size="md" onClick={handleCopy}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              텍스트 복사
            </Button>
          </div>
          <p className="mt-3 px-2 text-center text-[12px] leading-relaxed text-muted-foreground">
            공유 기능이 없는 환경에서는 클립보드에 복사돼요.
          </p>
        </>
      )}
    </div>
  )
}
