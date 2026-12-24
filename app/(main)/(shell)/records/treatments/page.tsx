'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  BellRing,
  CalendarClock,
  ChevronRight,
  Plus,
  Sparkles,
  Stethoscope,
  Trash2,
} from 'lucide-react'
import { FrameSheet } from '@/components/shell/frame-sheet'
import { NoPetState } from '@/components/shell/no-pet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { EmptyState, Field, ScreenHeader } from '@/components/ui/kit'
import { TREATMENT_LABEL } from '@/lib/content'
import {
  weekdayName,
  ddayLabel,
  dayLabel,
  daysUntil,
  monthDayLabel,
  parseKey,
  relativeDayLabel,
  todayKey,
} from '@/lib/dates'
import { getActivePet, nextSchedule, petTreatments } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import type { Treatment, TreatmentType } from '@/lib/types'
import { tr } from '@/lib/i18n'

const TYPE_OPTIONS: { value: TreatmentType; label: string }[] = [
  { value: 'checkup', label: tr("정기 검진") },
  { value: 'scaling', label: tr("스케일링") },
  { value: 'consult', label: tr("상담") },
  { value: 'vaccine', label: tr("예방접종") },
  { value: 'other', label: tr("기타") },
]

export default function TreatmentsPage() {
  const { state, actions } = useApp()
  const pet = getActivePet(state)
  const todayK = todayKey()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [type, setType] = useState<TreatmentType>('checkup')
  const [date, setDate] = useState(todayK)
  const [clinic, setClinic] = useState('')
  const [vet, setVet] = useState('')
  const [nextDate, setNextDate] = useState('')
  const [memo, setMemo] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (!pet) return <NoPetState />

  const treatments = petTreatments(state, pet.id)
  const next = nextSchedule(state, pet.id, todayK)

  const openSheet = () => {
    setType('checkup')
    setDate(todayK)
    setClinic('')
    setVet('')
    setNextDate('')
    setMemo('')
    setErrors({})
    setSheetOpen(true)
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!date) nextErrors.date = tr("진료 날짜를 선택해 주세요.")
    else if (date > todayK) nextErrors.date = tr("이미 다녀온 진료만 기록할 수 있어요. 다음 예정일은 아래에 적어주세요.")
    if (!clinic.trim()) nextErrors.clinic = tr("병원 이름을 입력해 주세요.")
    if (nextDate && date && nextDate <= date) {
      nextErrors.nextDate = tr("다음 예정일은 진료 날짜 이후여야 해요.")
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    actions.addTreatment({
      petId: pet.id,
      date,
      type,
      clinic,
      vet,
      memo,
      nextDate: nextDate || undefined,
    })
    setSheetOpen(false)
    toast.success(tr("진료 기록을 저장했어요"), {
      description: nextDate ? tr("다음 예정일은 {0}이에요.", [monthDayLabel(nextDate)]) : undefined,
    })
  }

  const removeTreatment = (treatment: Treatment) => {
    actions.removeTreatment(treatment.id)
    toast(tr("진료 기록을 삭제했어요"), {
      action: {
        label: tr("되돌리기"),
        onClick: () => {
          actions.addTreatment({
            petId: treatment.petId,
            date: treatment.date,
            type: treatment.type,
            clinic: treatment.clinic,
            vet: treatment.vet,
            memo: treatment.memo,
            nextDate: treatment.nextDate,
          })
        },
      },
    })
  }

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("진료 이력")} eyebrow="VET HISTORY" backHref="/records" />

      <div className="px-5">
        
        {next && next.nextDate ? (
          <section
            aria-label={tr("다음 진료 일정")}
            className="overflow-hidden rounded-[1.9rem] bg-forest p-5 text-cream shadow-[0_24px_40px_-28px_rgba(29,49,37,0.75)]"
          >
            
            <div className="flex items-center justify-between">
              
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
                
                NEXT APPOINTMENT
              </p>
              <span className="rounded-full bg-cream/12 px-3 py-1 font-serif text-[15px] text-cream ring-1 ring-cream/15 tabular-nums">
                
                {ddayLabel(next.nextDate)}
              </span>
            </div>
            <p className="mt-3 text-[24px] font-bold leading-tight tracking-tight">
              
              {TREATMENT_LABEL[next.type]}
            </p>
            <p className="mt-1 text-[13px] text-cream/70">
              
              {monthDayLabel(next.nextDate)} ({weekdayName(parseKey(next.nextDate).getDay())}) ·{' '}
              {daysUntil(next.nextDate) === 0
                ? tr("오늘이에요")
                : tr("{0}일 남았어요", [daysUntil(next.nextDate)])}
            </p>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-cream/10 px-3.5 py-3">
              
              <div className="min-w-0">
                
                <p className="truncate text-[13px] font-semibold">{next.clinic}</p>
                {next.vet && <p className="mt-0.5 text-[11.5px] text-cream/60">{next.vet}</p>}
              </div>
              <Link
                href="/my/notifications"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cream/15 px-3 py-1.5 text-[11.5px] font-semibold text-cream transition hover:bg-cream/25"
              >
                
                <BellRing className="size-3.5" aria-hidden="true" />
                {state.settings.vetReminder ? tr("알림 준비 중") : tr("알림 설정")}
              </Link>
            </div>
          </section>
        ) : (
          <div className="flex items-center gap-3.5 rounded-[1.9rem] border border-border/80 bg-card p-4">
            
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
              
              <CalendarClock className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              
              <p className="text-[14px] font-bold tracking-tight">{tr("예정된 진료가 없어요")}</p>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                {tr("기록을 추가할 때 다음 예정일을 함께 적으면 일정을 확인하기 쉬워요. 알림은 아직 준비 중이에요.")}</p>
            </div>
          </div>
        )}

        <Button
          type="button"
          onClick={openSheet}
          variant="outline"
          className="mt-4 h-12 w-full rounded-full border-dashed border-primary/40 bg-secondary/50 text-[14px] font-semibold text-primary hover:border-primary hover:bg-secondary"
        >
          
          <Plus className="size-4" aria-hidden="true" />{tr("진료 기록 추가")}</Button>

        <section className="mt-6" aria-label={tr("진료 기록 목록")}>
          
          <div className="mb-3 flex items-end justify-between">
            
            <div>
              
              <p className="text-[10px] font-semibold tracking-[0.2em] text-sage-500">HISTORY</p>
              <h2 className="mt-0.5 text-[16px] font-bold tracking-tight">{tr("지난 진료 기록")}</h2>
            </div>
            <span className="text-[12px] font-medium text-muted-foreground tabular-nums">{tr("총 {0}건", [treatments.length])}</span>
          </div>

          {treatments.length > 0 ? (
            <ol className="relative space-y-3">
              
              {treatments.map((treatment, index) => (
                <li key={treatment.id} className="relative flex gap-3">
                  
                  <div className="flex flex-col items-center pt-4">
                    
                    <span
                      className={
                        treatment.type === 'scaling'
                          ? 'grid size-8 shrink-0 place-items-center rounded-full bg-forest text-cream'
                          : 'grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-primary'
                      }
                    >
                      
                      {treatment.type === 'scaling' ? (
                        <Sparkles className="size-4" aria-hidden="true" />
                      ) : (
                        <Stethoscope className="size-4" aria-hidden="true" />
                      )}
                    </span>
                    {index < treatments.length - 1 && (
                      <span className="mt-1.5 w-px flex-1 bg-border" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 rounded-[1.6rem] border border-border/80 bg-card p-4">
                    
                    <div className="flex items-start justify-between gap-2">
                      
                      <div>
                        
                        <p className="text-[14px] font-bold tracking-tight">
                          
                          {TREATMENT_LABEL[treatment.type]}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                          
                          {dayLabel(treatment.date)} · {relativeDayLabel(treatment.date)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTreatment(treatment)}
                        aria-label={tr("{0} {1} 기록 삭제", [dayLabel(treatment.date), TREATMENT_LABEL[treatment.type]])}
                        className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-clay-soft hover:text-clay"
                      >
                        
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-3 text-[13px] font-semibold">
                      
                      {treatment.clinic}
                      {treatment.vet && (
                        <span className="font-normal text-muted-foreground">  · {treatment.vet}</span>
                      )}
                    </p>
                    {treatment.memo && (
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                        
                        {treatment.memo}
                      </p>
                    )}
                    {treatment.nextDate && (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[11.5px] font-semibold text-sage-700">
                        
                        <CalendarClock className="size-3.5" aria-hidden="true" />{tr("다음 예정")}{' '}{monthDayLabel(treatment.nextDate)}
                        {treatment.nextDate < todayK && tr(" (지난 일정)")}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState
              icon={Stethoscope}
              title={tr("아직 진료 기록이 없어요")}
              description={tr("정기 검진과 스케일링 이력을 모아두면 리포트가 더 정확해지고, 다음 진료 시점을 놓치지 않아요.")}
              action={
                <Button
                  type="button"
                  onClick={openSheet}
                  className="h-11 rounded-full px-5 text-[13.5px] font-semibold"
                >
                  {tr("첫 진료 기록 추가하기")}</Button>
              }
            />
          )}
        </section>

        <Link
          href="/records/report"
          className="mt-4 flex items-center gap-3.5 rounded-[1.6rem] bg-secondary p-4 transition hover:bg-sage-100"
        >
          
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card text-primary">
            
            <Sparkles className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 text-[13px] font-semibold text-secondary-foreground">
            {tr("이번 달 기록을 건강관리 리포트로 정리해 보세요")}</span>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      </div>

      <FrameSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={tr("진료 기록 추가")}
        description={tr("{0}가 다녀온 진료를 기록해 주세요.", [pet.name])}
      >
        
        <form onSubmit={submit} noValidate className="space-y-5">
          
          <Field label={tr("진료 유형")} required>
            
            <div className="grid grid-cols-2 gap-2">
              
              {TYPE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setType(option.value)}
                  aria-pressed={type === option.value}
                  className={
                    type === option.value
                      ? 'h-11 rounded-2xl border border-primary bg-secondary text-[13px] font-semibold text-secondary-foreground shadow-[inset_0_0_0_1px_var(--primary)]'
                      : 'h-11 rounded-2xl border border-border bg-card text-[13px] font-medium text-muted-foreground transition hover:border-sage-300 hover:text-foreground'
                  }
                >
                  
                  {option.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label={tr("진료 날짜")} htmlFor="treat-date" required error={errors.date}>
            
            <Input
              id="treat-date"
              type="date"
              value={date}
              max={todayK}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={Boolean(errors.date)}
            />
          </Field>

          <Field label={tr("병원 이름")} htmlFor="treat-clinic" required error={errors.clinic}>
            
            <Input
              id="treat-clinic"
              value={clinic}
              onChange={(event) => setClinic(event.target.value)}
              placeholder={tr("예: 포스동물의료센터")}
              maxLength={40}
              aria-invalid={Boolean(errors.clinic)}
            />
          </Field>

          <Field label={tr("담당 수의사")} htmlFor="treat-vet" hint={tr("선택")}>
            
            <Input
              id="treat-vet"
              value={vet}
              onChange={(event) => setVet(event.target.value)}
              placeholder={tr("예: 김서연 수의사")}
              maxLength={30}
            />
          </Field>

          <Field
            label={tr("다음 예정일")}
            htmlFor="treat-next"
            hint={tr("입력하면 홈 화면에 D-day로 표시돼요.")}
            error={errors.nextDate}
          >
            
            <Input
              id="treat-next"
              type="date"
              value={nextDate}
              min={date || todayK}
              onChange={(event) => setNextDate(event.target.value)}
              aria-invalid={Boolean(errors.nextDate)}
            />
          </Field>

          <Field label={tr("메모")} htmlFor="treat-memo" hint={tr("선택")}>
            
            <Textarea
              id="treat-memo"
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              maxLength={240}
              placeholder={type === 'vaccine' ? tr("접종 증명서에 적힌 백신 이름") : tr("예: 치석 1기. 3개월 뒤 재검진 예정.")}
            />
          </Field>

          <Button type="submit" className="h-12 w-full rounded-full text-[15px] font-semibold">
            {tr("진료 기록 저장하기")}</Button>
        </form>
      </FrameSheet>
    </div>
  )
}
