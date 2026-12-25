'use client'

import Link from 'next/link'
import {
  Award,
  CalendarClock,
  ChevronRight,
  Eye,
  ListChecks,
} from 'lucide-react'
import { GuestGuide, Nearby } from '@/components/guest-guide'
import { NoPetState } from '@/components/shell/no-pet'
import { ScreenHeader, SectionTitle } from '@/components/ui/kit'
import { TRAINING_STEPS, recommendArticles } from '@/lib/content'
import { ddayLabel, getStage, monthDayLabel, stageLabel, todayKey } from '@/lib/dates'
import { getActivePet, nextSchedule, trainingDoneIds } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { tr } from '@/lib/i18n'

export default function CarePage() {
  const { state } = useApp()
  const pet = getActivePet(state)

  if (!pet) return <GuestGuide care />

  const doneIds = trainingDoneIds(state, pet.id)
  const doneCount = TRAINING_STEPS.filter((step) => doneIds.has(step.id)).length
  const currentStep = TRAINING_STEPS.find((step) => !doneIds.has(step.id))
  const progress = Math.round((doneCount / TRAINING_STEPS.length) * 100)
  const stage = getStage(pet.birthDate)
  const articles = recommendArticles(stage, pet.concerns, 6)
  const next = nextSchedule(state, pet.id, todayKey())

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("건강")} eyebrow="CARE HUB" />

      <div className="px-5">
        
        <p className="text-[13px] leading-relaxed text-muted-foreground">{tr("{0}의 기록에 맞춰 훈련과 콘텐츠를 골라 드려요.", [pet.name])}</p>

        <Link
          href="/care/training"
          className="mt-4 block overflow-hidden rounded-[1.9rem] bg-forest p-5 text-cream shadow-[0_24px_40px_-28px_rgba(29,49,37,0.75)] transition active:scale-[0.995]"
        >
          
          <div className="flex items-center justify-between gap-2">
            
            <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
              
              4-WEEK PROGRAM
            </p>
            <span className="rounded-full bg-cream/12 px-3 py-1 text-[11.5px] font-semibold ring-1 ring-cream/15 tabular-nums">{tr("{0} / {1} 단계", [doneCount, TRAINING_STEPS.length])}</span>
          </div>
          <p className="mt-2.5 text-[22px] font-bold leading-tight tracking-tight">
            
            {currentStep ? tr("양치 적응 훈련") : tr("4주 훈련을 완료했어요")}
          </p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/65">
            
            {currentStep
              ? tr("지금은 {0}단계 · {1}", [currentStep.id, currentStep.title])
              : tr("이제 매일 2분 양치만 남았어요. 정말 잘했어요!")}
          </p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-cream/12">
            
            <div
              className="h-full rounded-full bg-cream transition-[width] duration-500"
              style={{ width: `${Math.max(progress, 2)}%` }}
            />
          </div>
          <div className="mt-4 flex items-center justify-between">
            
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold">
              
              {currentStep ? tr("이어서 하기") : tr("완료한 훈련 보기")}
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
            {currentStep ? (
              <ListChecks className="size-5 text-cream/55" aria-hidden="true" />
            ) : (
              <Award className="size-5 text-apricot" aria-hidden="true" />
            )}
          </div>
        </Link>

        <Link
          href="/care/checklist"
          className="mt-3 flex items-center gap-3.5 rounded-[1.5rem] border border-border/80 bg-card p-4 transition hover:border-sage-300"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-bold">{tr("생애주기 체크리스트")}</span>
            <span className="mt-0.5 block text-[12px] text-muted-foreground">{tr("나이 단계별 상담·기록 항목과 참고 지침")}</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>

        <div className="mt-3 grid grid-cols-2 gap-2">
          
          <Link
            href="/records/observations"
            className="rounded-[1.5rem] border border-border/80 bg-card p-4 transition hover:border-sage-300"
          >
            
            <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary">
              
              <Eye className="size-4" aria-hidden="true" />
            </span>
            <p className="mt-3 text-[13.5px] font-bold tracking-tight">{tr("오늘 상태 기록")}</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
              {tr("잇몸·치석 관찰 남기기")}</p>
          </Link>
          <Link
            href="/records/treatments"
            className="rounded-[1.5rem] border border-border/80 bg-card p-4 transition hover:border-sage-300"
          >
            
            <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary">
              
              <CalendarClock className="size-4" aria-hidden="true" />
            </span>
            <p className="mt-3 text-[13.5px] font-bold tracking-tight">{tr("다음 진료")}</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground tabular-nums">
              
              {next && next.nextDate
                ? `${monthDayLabel(next.nextDate)} · ${ddayLabel(next.nextDate)}`
                : tr("예정된 일정 없음")}
            </p>
          </Link>
        </div>

        <Link href="/assistant" className="mt-4 block rounded-xl bg-secondary p-4 font-semibold">AI 건강 질문 준비하기 →</Link><Nearby/><section className="mt-7" aria-label={tr("맞춤 구강 콘텐츠")}>
          
          <SectionTitle
            title={tr("{0}에게 맞춘 구강 콘텐츠", [pet.name])}
            eyebrow={`${stageLabel(stage)} · CARE LIBRARY`}
          />
          <ul className="space-y-2.5">
            
            {articles.map((article) => (
              <li key={article.slug}>
                
                <Link
                  href={`/care/learn/${article.slug}`}
                  className="flex items-center gap-3.5 rounded-[1.5rem] border border-border/80 bg-card p-3 transition hover:border-sage-300 active:scale-[0.995]"
                >
                  
                  <span className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[1.1rem] bg-muted">
                    
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={article.cover} alt="" className="size-full object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    
                    <span className="block text-[10.5px] font-semibold tracking-wider text-sage-500">{tr("{0} · {1}분", [article.tag, article.minutes])}</span>
                    <span className="mt-1 block text-[13.5px] font-bold leading-snug tracking-tight text-balance">
                      
                      {article.title}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-7 rounded-[1.5rem] bg-secondary/70 px-4 py-3.5 text-center text-[12px] leading-relaxed text-secondary-foreground">
          {tr("콘텐츠는 일반적인 관리 정보이며 수의사의 검토를 받은 것은 아니에요. 아이의 상태가 걱정된다면 진료를 우선해 주세요.")}</p>
      </div>
    </div>
  )
}
