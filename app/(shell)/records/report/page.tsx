'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  ArrowDownRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Copy,
  Eye,
  FileText,
  Minus,
  Sparkles,
  Stethoscope,
  Timer,
} from 'lucide-react'
import { NoPetState } from '@/components/shell/no-pet'
import { ScreenHeader, SectionTitle, StatTile } from '@/components/ui/kit'
import { TRAINING_STEPS } from '@/lib/content'
import { WEEKDAYS_KO, ageLabel, formatDuration, monthDayLabel, monthLabel, todayKey } from '@/lib/dates'
import {
  bestStreak,
  currentStreak,
  getActivePet,
  monthSummary,
  trainingDoneIds,
} from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

function gradeFor(pct: number): string {
  if (pct >= 85) return '아주 좋아요'
  if (pct >= 65) return '꾸준히 잘하고 있어요'
  if (pct >= 40) return '조금씩 늘려가요'
  if (pct > 0) return '다시 시작해요'
  return '기록 없음'
}

export default function ReportPage() {
  const { state } = useApp()
  const pet = getActivePet(state)
  const now = new Date()
  const todayK = todayKey(now)
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() })

  if (!pet) return <NoPetState />

  const canGoNext =
    cursor.year < now.getFullYear() ||
    (cursor.year === now.getFullYear() && cursor.month < now.getMonth())
  const isCurrentMonth = cursor.year === now.getFullYear() && cursor.month === now.getMonth()

  const shiftMonth = (delta: number) => {
    setCursor((c) => {
      const next = new Date(c.year, c.month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  const summary = monthSummary(state, pet.id, cursor.year, cursor.month, todayK)
  const isEmpty =
    summary.brushedDays === 0 &&
    summary.photos === 0 &&
    summary.observations === 0 &&
    summary.treatments === 0

  const monthScored = state.photos
    .filter(
      (p) =>
        p.petId === pet.id &&
        p.date.startsWith(summary.key) &&
        p.date <= todayK &&
        typeof p.score === 'number',
    )
    .sort((a, b) => a.date.localeCompare(b.date))
  const firstScored = monthScored[0]
  const lastScored = monthScored[monthScored.length - 1]
  const scoreDelta =
    firstScored && lastScored && firstScored.id !== lastScored.id
      ? (lastScored.score as number) - (firstScored.score as number)
      : null

  const streakNow = currentStreak(state, pet.id, todayK)
  const streakBest = bestStreak(state, pet.id)
  const doneSteps = trainingDoneIds(state, pet.id)
  const nextStep = TRAINING_STEPS.find((s) => !doneSteps.has(s.id))

  const weekdayCounts = summary.weekdayCounts
  const maxCount = Math.max(...weekdayCounts, 1)

  const suggestion = nextStep
    ? {
        title: `${nextStep.id}단계 준비: ${nextStep.title}`,
        desc: '4주 적응 훈련을 이어가면 양치가 한결 편안해져요.',
        href: '/care/training',
        cta: '훈련 이어가기',
      }
    : summary.pct >= 80
      ? {
          title: '지금 페이스가 아주 좋아요',
          desc: '다음 달에도 주 5회 이상 양치를 이어가요. 양치 시간을 점검해 보세요.',
          href: '/my/notifications',
          cta: '시간 점검하기',
        }
      : {
          title: '다음 달 목표는 주 4회 양치',
          desc: '매일 같은 시간을 정해 두면 습관을 만들기 훨씬 쉬워져요.',
          href: '/my/notifications',
          cta: '시간 정하기',
        }

  const buildText = () => {
    const lines = [
      'PAWSMILE 월간 구강 리포트',
      `${monthLabel(cursor.year, cursor.month)} · ${pet.name} (${pet.breed}, ${ageLabel(pet.birthDate)})`,
      '',
      `양치 완료율 ${summary.pct}% (${summary.brushedDays}/${summary.totalDays}일)`,
      `총 양치 시간 ${formatDuration(summary.totalSec)} · 평균 ${formatDuration(summary.avgSec)}`,
      `구강 사진 ${summary.photos}장 · 관찰 기록 ${summary.observations}건 · 진료 ${summary.treatments}건`,
      scoreDelta !== null
        ? `구강 상태 점수 ${firstScored.score} → ${lastScored.score} (${scoreDelta > 0 ? '+' : ''}${scoreDelta})`
        : null,
      `현재 연속 양치 ${streakNow}일 · 최고 연속 ${streakBest}일`,
    ].filter(Boolean)
    return lines.join('\n')
  }

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildText())
      toast.success('리포트 요약을 복사했어요', { description: '진료나 가족과 공유해 보세요.' })
    } catch {
      toast.error('복사하지 못했어요', { description: '브라우저의 클립보드 권한을 확인해 주세요.' })
    }
  }

  return (
    <div className="anim-rise pb-8">
      <ScreenHeader title="건강관리 리포트" eyebrow="MONTHLY REPORT" backHref="/records" />

      <div className="px-5">
        <section aria-label="월간 요약">
          <div className="overflow-hidden rounded-[1.9rem] bg-forest p-5 text-cream shadow-[0_24px_40px_-28px_rgba(29,49,37,0.75)]">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="이전 달"
                className="grid size-8 place-items-center rounded-full bg-cream/10 text-cream ring-1 ring-cream/15 transition hover:bg-cream/20 active:scale-95"
              >
                <ChevronLeft className="size-4" />
              </button>
              <p className="text-[13.5px] font-bold tracking-tight tabular-nums">
                {monthLabel(cursor.year, cursor.month)}
              </p>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                disabled={!canGoNext}
                aria-label="다음 달"
                className="grid size-8 place-items-center rounded-full bg-cream/10 text-cream ring-1 ring-cream/15 transition hover:bg-cream/20 active:scale-95 disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>

            {isEmpty ? (
              <div className="py-7 text-center">
                <FileText className="mx-auto size-8 text-cream/45" aria-hidden="true" />
                <p className="mt-3 text-[18px] font-bold tracking-tight">이 달의 기록이 없어요</p>
                <p className="mx-auto mt-1.5 max-w-[16rem] text-[12.5px] leading-relaxed text-cream/65">
                  {isCurrentMonth
                    ? '오늘의 양치를 기록하면 이곳에 리포트가 만들어져요.'
                    : '기록이 있는 달로 이동해 리포트를 확인해 보세요.'}
                </p>
                {isCurrentMonth ? (
                  <Link
                    href="/records/brush"
                    className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-cream px-5 text-[13.5px] font-bold text-forest transition hover:bg-white"
                  >
                    양치 기록 시작하기
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-cream px-5 text-[13.5px] font-bold text-forest transition hover:bg-white"
                  >
                    이전 달 보기
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
                      BRUSHING RATE
                    </p>
                    <p className="mt-1.5 flex items-baseline gap-1 font-serif text-[64px] leading-none tracking-tight tabular-nums">
                      {summary.pct}
                      <span className="font-sans text-[20px] font-semibold text-cream/70">%</span>
                    </p>
                    <p className="mt-2.5 text-[12.5px] text-cream/70">
                      {summary.totalDays}일 중 {summary.brushedDays}일 양치했어요
                    </p>
                  </div>
                  <div className="pb-1 text-right">
                    <span className="inline-block rounded-full bg-cream/12 px-3 py-1.5 text-[11.5px] font-semibold text-cream ring-1 ring-cream/15">
                      {gradeFor(summary.pct)}
                    </span>
                    <p className="mt-2 text-[11px] text-cream/55">
                      {pet.name} · {ageLabel(pet.birthDate)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-cream/12">
                  <div
                    className="h-full rounded-full bg-cream transition-[width] duration-500"
                    style={{ width: `${Math.max(summary.pct, 2)}%` }}
                  />
                </div>
              </>
            )}
          </div>
        </section>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <StatTile icon={Check} label="양치 완료 일수" value={summary.brushedDays} unit="일" />
          <StatTile icon={Timer} label="총 양치 시간" value={Math.round(summary.totalSec / 60)} unit="분" />
          <StatTile icon={Camera} label="구강 사진" value={summary.photos} unit="장" />
          <StatTile icon={Eye} label="관찰 기록" value={summary.observations} unit="건" />
        </div>

        {!isEmpty && (
          <>
            <section className="mt-6" aria-label="요일별 양치 리듬">
              <SectionTitle title="요일별 양치 리듬" eyebrow="RHYTHM" />
              <div className="rounded-[1.7rem] border border-border/80 bg-card p-4">
                <div className="flex items-end justify-between gap-1.5">
                  {weekdayCounts.map((count, i) => {
                    const isTop = i === summary.topWeekday
                    const height = count === 0 ? 4 : Math.max(12, Math.round((count / maxCount) * 96))
                    return (
                      <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                        <span className="text-[10.5px] font-semibold text-muted-foreground tabular-nums">
                          {count > 0 ? count : '\u00A0'}
                        </span>
                        <span
                          className={cn(
                            'w-full max-w-[26px] rounded-t-lg rounded-b-[3px]',
                            isTop ? 'bg-primary' : count > 0 ? 'bg-sage-300' : 'bg-muted',
                          )}
                          style={{ height: `${height}px` }}
                        />
                        <span
                          className={cn(
                            'text-[11px] font-medium',
                            i === 0 ? 'text-clay' : i === 6 ? 'text-primary' : 'text-muted-foreground',
                          )}
                        >
                          {WEEKDAYS_KO[i]}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <p className="mt-3 border-t border-border/60 pt-3 text-[12px] leading-relaxed text-muted-foreground">
                  {summary.topWeekday !== null
                    ? `${WEEKDAYS_KO[summary.topWeekday]}요일에 가장 자주 양치했어요. 다음 달에는 다른 요일도 함께 챙겨봐요.`
                    : '이 달에는 양치 기록이 없어요.'}
                </p>
              </div>
            </section>

            <section className="mt-6" aria-label="구강 상태 점수 변화">
              <SectionTitle
                title="구강 상태 변화"
                eyebrow="ORAL SCORE"
                actionLabel="앨범"
                actionHref="/capture"
              />
              {scoreDelta !== null && firstScored && lastScored ? (
                <div className="rounded-[1.7rem] border border-border/80 bg-card p-4">
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <p className="font-serif text-[34px] leading-none text-muted-foreground tabular-nums">
                        {firstScored.score}
                      </p>
                      <p className="mt-1.5 text-[11px] text-muted-foreground">
                        {monthDayLabel(firstScored.date)}
                      </p>
                    </div>
                    <div className="flex flex-1 items-center gap-1.5" aria-hidden="true">
                      <span className="h-px flex-1 bg-border" />
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold tabular-nums',
                          scoreDelta > 0
                            ? 'bg-secondary text-sage-700'
                            : scoreDelta < 0
                              ? 'bg-clay-soft text-clay'
                              : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {scoreDelta > 0 ? (
                          <ArrowUpRight className="size-3.5" />
                        ) : scoreDelta < 0 ? (
                          <ArrowDownRight className="size-3.5" />
                        ) : (
                          <Minus className="size-3.5" />
                        )}
                        {scoreDelta > 0 ? '+' : ''}
                        {scoreDelta}점
                      </span>
                      <span className="h-px flex-1 bg-border" />
                    </div>
                    <div className="text-center">
                      <p className="font-serif text-[34px] leading-none text-forest tabular-nums">
                        {lastScored.score}
                      </p>
                      <p className="mt-1.5 text-[11px] text-muted-foreground">
                        {monthDayLabel(lastScored.date)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    {scoreDelta > 0
                      ? '점점 좋아지고 있어요. 지금의 양치 루틴을 그대로 유지해 주세요.'
                      : scoreDelta < 0
                        ? '점수가 조금 낮아졌어요. 양치 시간을 조금 늘리고 관찰 기록을 남겨보세요.'
                        : '지난 촬영과 비슷한 상태를 유지하고 있어요.'}
                  </p>
                </div>
              ) : (
                <div className="rounded-[1.7rem] border border-dashed border-border bg-card/70 p-4 text-[12.5px] leading-relaxed text-muted-foreground">
                  이 달에 상태 점수가 있는 사진이 2장 이상이면 변화를 보여드려요. 사진을 남길 때 내가 느낀
                  구강 상태 점수도 함께 기록해 보세요.
                </div>
              )}
            </section>

            <section className="mt-6" aria-label="관찰 기록 요약">
              <SectionTitle
                title="관찰 기록 요약"
                eyebrow="OBSERVATIONS"
                actionLabel="전체 보기"
                actionHref="/records/observations"
              />
              {summary.highSeverity > 0 ? (
                <div className="flex items-start gap-3 rounded-[1.6rem] bg-clay-soft p-4 text-clay">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p className="text-[12.5px] leading-relaxed">
                    높은 심각도의 관찰 기록이 {summary.highSeverity}건 있어요. 잇몸 출혈이나 식사
                    불편이 이어진다면 수의사 상담을 권장드려요.
                  </p>
                </div>
              ) : (
                <div className="rounded-[1.6rem] border border-border/80 bg-card p-4 text-[12.5px] leading-relaxed text-muted-foreground">
                  {summary.observations > 0
                    ? `이 달에 ${summary.observations}건을 관찰했고, 주의가 필요한 기록은 없었어요.`
                    : '이 달에는 관찰 기록이 없어요. 양치할 때 잇몸 색을 살펴보고 남겨보세요.'}
                </div>
              )}
            </section>

            {summary.treatments > 0 && (
              <Link
                href="/records/treatments"
                className="mt-3 flex items-center gap-3.5 rounded-[1.6rem] border border-border/80 bg-card p-4 transition hover:bg-muted/40"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                  <Stethoscope className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 text-[13px] font-semibold">
                  이 달에 진료 기록이 {summary.treatments}건 있어요
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            )}
          </>
        )}

        <section className="mt-6" aria-label="다음 달 제안">
          <div className="rounded-[1.7rem] bg-secondary/80 p-4">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card text-primary">
                <Sparkles className="size-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-sage-600">
                  NEXT STEP
                </p>
                <p className="mt-0.5 text-[14px] font-bold leading-snug tracking-tight">
                  {suggestion.title}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {suggestion.desc}
                </p>
                <Link
                  href={suggestion.href}
                  className="mt-3 inline-flex h-10 items-center justify-center gap-1 rounded-full bg-primary px-4 text-[12.5px] font-semibold text-primary-foreground transition hover:bg-sage-700"
                >
                  {suggestion.cta}
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {!isEmpty && (
          <button
            type="button"
            onClick={copySummary}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-[13px] font-semibold text-foreground transition hover:bg-muted"
          >
            <Copy className="size-4" aria-hidden="true" />
            리포트 요약 복사하기
          </button>
        )}
      </div>
    </div>
  )
}
