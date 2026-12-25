'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  ListChecks,
  Timer,
} from 'lucide-react'
import { NoPetState } from '@/components/shell/no-pet'
import { ScreenHeader } from '@/components/ui/kit'
import { TRAINING_STEPS, TRAINING_WEEKS, type TrainingStep } from '@/lib/content'
import { getActivePet, trainingDoneIds } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

export default function TrainingPage() {
  const { state, actions } = useApp()
  const pet = getActivePet(state)
  const [expanded, setExpanded] = useState<number | null | 'auto'>('auto')

  if (!pet) return <NoPetState />

  const doneIds = trainingDoneIds(state, pet.id)
  const doneCount = TRAINING_STEPS.filter((step) => doneIds.has(step.id)).length
  const currentStep = TRAINING_STEPS.find((step) => !doneIds.has(step.id))
  const allDone = !currentStep
  const progress = Math.round((doneCount / TRAINING_STEPS.length) * 100)
  const expandedId = expanded === 'auto' ? (currentStep?.id ?? null) : expanded

  const toggleExpanded = (id: number) => {
    setExpanded(expandedId === id ? null : id)
  }

  const toggleDone = (step: TrainingStep) => {
    const wasDone = doneIds.has(step.id)
    actions.setTrainingStep(pet.id, step.id, !wasDone)
    if (wasDone) {
      toast(tr("'{0}' 완료를 취소했어요", [step.title]))
      return
    }
    if (step.id === TRAINING_STEPS.length) {
      toast.success(tr("4주 적응 훈련을 모두 마쳤어요!"), {
        description: tr("이제 매일 2분 양치 루틴으로 이어가요."),
      })
    } else {
      const nextStep = TRAINING_STEPS.find((s) => s.id === step.id + 1)
      toast.success(tr("{0}단계 완료", [step.id]), {
        description: nextStep ? tr("다음은 {0}단계 '{1}'이에요.", [nextStep.id, nextStep.title]) : undefined,
      })
    }
  }

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("양치 적응 훈련")} eyebrow="4-WEEK PROGRAM" backHref="/care" />

      <div className="px-5">
        
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          {tr("아이가 스스로 입을 내밀 때까지, 하루 1분씩 4주 동안 천천히 적응해요.")}</p>

        <section
          aria-label={tr("훈련 진행 상황")}
          className="mt-4 overflow-hidden rounded-[1.9rem] bg-forest p-5 text-cream shadow-[0_24px_40px_-28px_rgba(29,49,37,0.75)]"
        >
          
          <div className="flex items-end justify-between gap-4">
            
            <div className="min-w-0">
              
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
                
                {allDone ? 'PROGRAM COMPLETE' : 'YOUR PROGRESS'}
              </p>
              <p className="mt-1.5 font-serif text-[54px] leading-none tabular-nums">
                
                {doneCount}
                <span className="text-[24px] text-cream/50">  / {TRAINING_STEPS.length}</span>
              </p>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-cream/70">
                
                {currentStep
                  ? tr("지금은 {0}단계 · {1}", [currentStep.id, currentStep.title])
                  : tr("{0}가 4주 코스를 모두 마쳤어요", [pet.name])}
              </p>
            </div>
            {allDone ? (
              <Award className="size-10 shrink-0 text-apricot" aria-hidden="true" />
            ) : (
              <ListChecks className="size-9 shrink-0 text-cream/55" aria-hidden="true" />
            )}
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-cream/12">
            
            <div
              className="h-full rounded-full bg-cream transition-[width] duration-500"
              style={{ width: `${Math.max(progress, 2)}%` }}
            />
          </div>
        </section>

        {allDone && (
          <div className="mt-3 flex items-start gap-3 rounded-[1.6rem] bg-secondary p-4">
            
            <Award className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-secondary-foreground">
              
              <p className="font-bold">{tr("축하해요, 4주 적응 훈련을 완료했어요.")}</p>
              <p className="mt-0.5">{tr("이제는 매일 2분 양치 기록으로 구강 건강을 지켜가요.")}</p>
              <Link
                href="/records/brush"
                className="mt-2.5 inline-flex items-center gap-0.5 text-[12.5px] font-semibold text-primary"
              >
                {tr("양치 기록하러 가기")}<ChevronRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {TRAINING_WEEKS.map((week) => {
          const steps = TRAINING_STEPS.filter((step) => step.week === week.week)
          return (
            <section key={week.week} className="mt-7" aria-label={tr("{0}주차 {1}", [week.week, week.title])}>
              
              <div className="mb-3 flex items-start gap-3">
                
                <span className="mt-0.5 shrink-0 rounded-full bg-forest px-2.5 py-1 text-[10.5px] font-bold tracking-wider text-cream">{tr("{0}주차", [week.week])}</span>
                <div className="min-w-0">
                  
                  <h2 className="text-[15px] font-bold leading-snug tracking-tight">{week.title}</h2>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                    
                    {week.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                
                {steps.map((step) => {
                  const done = doneIds.has(step.id)
                  const isCurrent = currentStep?.id === step.id
                  const isOpen = expandedId === step.id
                  return (
                    <div
                      key={step.id}
                      className={cn(
                        'overflow-hidden rounded-[1.5rem] border bg-card transition-colors',
                        isCurrent
                          ? 'border-primary/45 shadow-[0_10px_24px_-20px_rgba(29,49,37,0.5)]'
                          : 'border-border/80',
                      )}
                    >
                      
                      <button
                        type="button"
                        onClick={() => toggleExpanded(step.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center gap-3 p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        
                        <span
                          className={cn(
                            'grid size-9 shrink-0 place-items-center rounded-full text-[13px] font-bold tabular-nums',
                            done
                              ? 'bg-primary text-primary-foreground'
                              : isCurrent
                                ? 'bg-secondary text-primary ring-1 ring-primary/35'
                                : 'bg-muted text-muted-foreground',
                          )}
                        >
                          
                          {done ? (
                            <Check className="size-4" strokeWidth={2.6} aria-hidden="true" />
                          ) : (
                            step.id
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          
                          <span className="flex flex-wrap items-center gap-1.5">
                            
                            <span className="text-[14px] font-bold leading-snug tracking-tight">
                              
                              {step.title}
                            </span>
                            {isCurrent && (
                              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                                {tr("지금")}</span>
                            )}
                            {done && (
                              <span className="text-[10.5px] font-semibold text-sage-600">{tr("완료")}</span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">
                            
                            {step.summary}
                          </span>
                        </span>
                        <ChevronDown
                          className={cn(
                            'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
                            isOpen && 'rotate-180',
                          )}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <div className="anim-fade border-t border-border/70 px-4 pb-4 pt-3.5">
                          
                          <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-sage-600">
                            
                            <Timer className="size-3.5" aria-hidden="true" />
                            {step.duration}
                          </p>
                          <ol className="mt-3 space-y-2">
                            
                            {step.how.map((line, index) => (
                              <li
                                key={line}
                                className="flex gap-2.5 text-[13px] leading-relaxed text-foreground"
                              >
                                
                                <span className="mt-[3px] grid size-[18px] shrink-0 place-items-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground tabular-nums">
                                  
                                  {index + 1}
                                </span>
                                {line}
                              </li>
                            ))}
                          </ol>
                          <div className="mt-3.5 flex gap-2.5 rounded-2xl bg-secondary/70 p-3">
                            
                            <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                            <p className="text-[12px] leading-relaxed text-secondary-foreground">
                              
                              {step.tip}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleDone(step)}
                            className={cn(
                              'mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[13.5px] font-semibold transition active:scale-[0.99]',
                              done
                                ? 'border border-border bg-card text-foreground hover:bg-muted'
                                : 'bg-primary text-primary-foreground hover:bg-sage-700',
                            )}
                          >
                            
                            {done ? (
                              tr("완료 취소")
                            ) : (
                              <>
                                
                                <Check className="size-4" aria-hidden="true" />{tr("이 단계 완료하기")}</>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}

        <p className="mt-7 rounded-[1.5rem] bg-secondary/70 px-4 py-3.5 text-[12px] leading-relaxed text-secondary-foreground">
          {tr("아이 컨디션이 안 좋은 날은 건너뛰어도 괜찮아요. 아이가 싫어하면 한 단계 뒤로 돌아가 더 천천히 반복해 주세요.")}</p>
      </div>
    </div>
  )
}
