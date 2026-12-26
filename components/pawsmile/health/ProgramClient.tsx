'use client'

import { Check, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/pawsmile/Button'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { Sheet } from '@/components/pawsmile/Sheet'
import { PROGRAM_STEPS, type ProgramStep } from '@/lib/pawsmile/program'
import { getProgramStepsDone } from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'

export function ProgramClient() {
  const { data, activePet, activePetKey, toggleProgramStep, notify } = usePawsmile()
  const [detail, setDetail] = useState<ProgramStep | null>(null)
  const doneIds = getProgramStepsDone(data, activePetKey)
  const doneCount = PROGRAM_STEPS.filter((step) => doneIds.includes(step.id)).length
  const petLabel = activePet?.name.trim() || '우리 아이'
  const progress = Math.round((doneCount / PROGRAM_STEPS.length) * 100)

  const toggle = (step: ProgramStep) => {
    const wasDone = doneIds.includes(step.id)
    toggleProgramStep(step.id)
    notify(wasDone ? `${step.order}단계를 다시 할 단계로 두었어요.` : `${step.order}단계를 마쳤어요.`)
  }

  return (
    <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
      <PageHeader title="양치 적응 프로그램" backHref="/health" />

      <div className="mt-5">
        <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">다섯 단계</p>
        <h1 className="mt-1.5 text-balance font-sans font-semibold text-[27px] leading-[1.38] tracking-[-0.025em] text-foreground">
          한 단계씩,
          <br />
          {petLabel}의 속도로
        </h1>
        <p className="mt-3 text-pretty text-[14px] leading-relaxed text-muted-foreground">
          칫솔을 바로 대는 것이 어려운 아이도 괜찮아요. 며칠씩 천천히, 아이가 편안해진 만큼만
          이어가면 돼요.
        </p>
      </div>

      <div className="mt-5 rounded-[22px] border border-line bg-card px-5 py-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[13px] font-semibold text-foreground">진행 상황</p>
          <p className="tabular text-[13px] font-semibold text-primary">
            {doneCount}/{PROGRAM_STEPS.length} 단계
          </p>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-label="프로그램 진행률"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2.5 text-[12px] text-muted-foreground">
          {doneCount === PROGRAM_STEPS.length
            ? '모든 단계를 마쳤어요. 이제 매일의 양치로 이어가요.'
            : '완료한 단계는 언제든 다시 미완료로 바꿀 수 있어요.'}
        </p>
      </div>

      <ol className="mt-5 space-y-2.5">
        {PROGRAM_STEPS.map((step) => {
          const done = doneIds.includes(step.id)
          return (
            <li
              key={step.id}
              className={cn(
                'flex items-center gap-3 rounded-[22px] border bg-card p-2',
                done ? 'border-primary/30' : 'border-line',
              )}
            >
              <button
                type="button"
                onClick={() => setDetail(step)}
                className="pressable flex min-h-[64px] min-w-0 flex-1 items-center gap-3 rounded-[18px] px-2 text-left"
              >
                <span
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold',
                    done ? 'bg-sage-soft text-primary' : 'bg-muted text-muted-foreground',
                  )}
                  aria-hidden="true"
                >
                  {step.order}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-[15px] font-bold tracking-[-0.02em] text-foreground">
                      {step.title}
                    </span>
                    <span className="shrink-0 text-[12px] text-muted-foreground">
                      {step.duration}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                    {step.subtitle}
                  </span>
                </span>
              </button>
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`${step.title} 단계 ${done ? '완료 취소' : '완료 표시'}`}
                onClick={() => toggle(step)}
                className={cn(
                  'pressable mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                  done
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-line bg-background text-transparent',
                )}
              >
                <Check className="h-5 w-5" strokeWidth={2.8} aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ol>

      <p className="mt-5 px-1 text-[12px] leading-relaxed text-muted-foreground">
        아이가 불편해하거나 통증을 보이면 단계를 서두르지 말고 이전 단계로 돌아가 주세요.
      </p>

      <Sheet
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `${detail.order}단계 · ${detail.title}` : '단계'}
        description={detail?.subtitle}
        footer={
          detail ? (
            <Button
              variant={doneIds.includes(detail.id) ? 'outline' : 'primary'}
              className="w-full"
              onClick={() => {
                toggle(detail)
                setDetail(null)
              }}
            >
              {doneIds.includes(detail.id) ? '완료 취소하기' : '이 단계 완료했어요'}
            </Button>
          ) : null
        }
      >
        {detail ? (
          <div>
            <p className="text-[15px] leading-[1.72] text-foreground/85">{detail.description}</p>
            <ul className="mt-4 space-y-2 rounded-[18px] bg-background/80 p-3.5 ring-1 ring-line/70">
              {detail.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-[13px] leading-relaxed text-muted-foreground">
                  <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/90" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12px] text-muted-foreground">예상 기간 · {detail.duration}</p>
          </div>
        ) : null}
      </Sheet>
    </div>
  )
}
