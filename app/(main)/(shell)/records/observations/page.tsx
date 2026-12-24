'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ChevronRight, CircleAlert, Eye, Plus, Stethoscope, Trash2 } from 'lucide-react'
import { FrameSheet } from '@/components/shell/frame-sheet'
import { NoPetState } from '@/components/shell/no-pet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  ChipToggle,
  EmptyState,
  Field,
  ScreenHeader,
  Segmented,
} from '@/components/ui/kit'
import { SEVERITY_LABEL, SYMPTOMS, SYMPTOM_LABEL } from '@/lib/content'
import { dayLabel, relativeDayLabel, todayKey } from '@/lib/dates'
import { getActivePet, petObservations } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import type { Observation, Severity } from '@/lib/types'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

function severityClass(severity: Severity) {
  if (severity === 'high') return 'bg-clay-soft text-clay'
  if (severity === 'mid') return 'bg-apricot-soft text-accent-foreground'
  return 'bg-secondary text-sage-700'
}

export default function ObservationsPage() {
  const { state, actions } = useApp()
  const pet = getActivePet(state)
  const todayK = todayKey()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [date, setDate] = useState(todayK)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [severity, setSeverity] = useState<Severity>('low')
  const [memo, setMemo] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (!pet) return <NoPetState />

  const observations = petObservations(state, pet.id)
  const latestHigh = observations.filter((o) => o.severity === 'high')

  const openSheet = () => {
    setDate(todayK)
    setSymptoms([])
    setSeverity('low')
    setMemo('')
    setErrors({})
    setSheetOpen(true)
  }

  const toggleSymptom = (id: string) => {
    setErrors((e) => ({ ...e, symptoms: '' }))
    setSymptoms((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id)
      if (id === 'none') return ['none']
      return [...prev.filter((s) => s !== 'none'), id]
    })
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!date) next.date = tr("날짜를 선택해 주세요.")
    else if (date > todayK) next.date = tr("오늘 이후의 날짜는 기록할 수 없어요.")
    if (symptoms.length === 0) next.symptoms = tr("해당하는 증상을 하나 이상 선택해 주세요.")
    setErrors(next)
    if (Object.keys(next).length > 0) return

    const hasNone = symptoms.includes('none')
    const finalSeverity: Severity = hasNone ? 'low' : severity
    actions.addObservation({
      petId: pet.id,
      date,
      symptoms,
      severity: finalSeverity,
      memo,
    })
    setSheetOpen(false)
    const firstLabel = SYMPTOM_LABEL[symptoms[0]] ?? ''
    toast.success(tr("관찰 기록을 저장했어요"), {
      description:
        finalSeverity === 'high'
          ? tr("심각도가 높아요. 수의사 상담을 권장드려요.")
          : symptoms.length === 1
            ? firstLabel
            : tr("{0} 외 {1}건", [firstLabel, symptoms.length - 1]),
    })
  }

  const removeObservation = (observation: Observation) => {
    actions.removeObservation(observation.id)
    toast(tr("관찰 기록을 삭제했어요"), {
      action: {
        label: tr("되돌리기"),
        onClick: () => {
          actions.addObservation({
            petId: observation.petId,
            date: observation.date,
            symptoms: observation.symptoms,
            severity: observation.severity,
            memo: observation.memo,
          })
        },
      },
    })
  }

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("구강 상태 관찰")} eyebrow="OBSERVATION LOG" backHref="/records" />

      <div className="px-5">
        
        <p className="text-[13px] leading-relaxed text-muted-foreground">{tr("양치할 때 본 잇몸 색, 입냄새, 치석의 변화를 {0}의 기록으로 남겨보세요.", [pet.name])}</p>

        <Button
          type="button"
          onClick={openSheet}
          variant="outline"
          className="mt-4 h-12 w-full rounded-full border-dashed border-primary/40 bg-secondary/50 text-[14px] font-semibold text-primary hover:border-primary hover:bg-secondary"
        >
          
          <Plus className="size-4" aria-hidden="true" />{tr("오늘 상태 기록하기")}</Button>

        {latestHigh.length > 0 && (
          <div className="mt-4 flex items-start gap-3 rounded-[1.5rem] bg-clay-soft p-4">
            
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-clay" aria-hidden="true" />
            <div className="text-[12.5px] leading-relaxed text-clay">
              
              <p className="font-bold">{tr("높은 심각도의 관찰 기록이 {0}건 있어요.", [latestHigh.length])}</p>
              <p className="mt-0.5">
                {tr("잇몸 출혈이나 식사 불편이 계속되면 수의사 진료를 권장드려요.")}{' '}
                <Link href="/records/treatments" className="font-semibold underline underline-offset-2">
                  {tr("진료 이력 보기")}</Link>
              </p>
            </div>
          </div>
        )}

        <div className="mt-6">
          
          {observations.length > 0 ? (
            <ul className="space-y-3">
              
              {observations.map((obs) => (
                <li key={obs.id} className="rounded-[1.7rem] border border-border/80 bg-card p-4">
                  
                  <div className="flex items-start justify-between gap-3">
                    
                    <div>
                      
                      <p className="text-[13.5px] font-bold tracking-tight">{dayLabel(obs.date)}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                        
                        {relativeDayLabel(obs.date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[11px] font-semibold',
                          severityClass(obs.severity),
                        )}
                      >{tr("심각도 {0}", [SEVERITY_LABEL[obs.severity]])}</span>
                      <button
                        type="button"
                        onClick={() => removeObservation(obs)}
                        aria-label={tr("{0} 관찰 기록 삭제", [dayLabel(obs.date)])}
                        className="grid size-8 place-items-center rounded-full text-muted-foreground transition hover:bg-clay-soft hover:text-clay"
                      >
                        
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    
                    {obs.symptoms.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-border bg-background px-2.5 py-1 text-[11.5px] font-medium text-foreground"
                      >
                        
                        {SYMPTOM_LABEL[s] ?? s}
                      </span>
                    ))}
                  </div>

                  {obs.memo && (
                    <p className="mt-3 rounded-2xl bg-background px-3.5 py-3 text-[12.5px] leading-relaxed text-muted-foreground">
                      
                      {obs.memo}
                    </p>
                  )}

                  {obs.severity === 'high' && (
                    <p className="mt-3 flex items-center gap-1.5 text-[11.5px] font-semibold text-clay">
                      
                      <Stethoscope className="size-3.5" aria-hidden="true" />{tr("수의사 상담을 권장하는 기록이에요")}</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Eye}
              title={tr("아직 관찰 기록이 없어요")}
              description={tr("양치할 때마다 잇몸과 치석을 살펴보고, 눈에 띄는 변화가 있으면 남겨주세요. 진료 때 큰 도움이 돼요.")}
              action={
                <Button
                  type="button"
                  onClick={openSheet}
                  className="h-11 rounded-full px-5 text-[13.5px] font-semibold"
                >
                  {tr("첫 관찰 기록 남기기")}</Button>
              }
            />
          )}
        </div>

        <section className="mt-6 rounded-[1.7rem] bg-secondary/70 p-4" aria-label={tr("이런 증상이 보이면 기록해 두세요")}>
          
          <h2 className="text-[13.5px] font-bold tracking-tight text-secondary-foreground">
            {tr("이런 증상이 보이면 기록해 두세요")}</h2>
          <ul className="mt-3 space-y-2.5">
            
            {SYMPTOMS.filter((s) => s.id !== 'none').map((s) => (
              <li key={s.id} className="flex items-start gap-2.5 text-[12.5px] leading-snug text-secondary-foreground">
                
                <span className="mt-[6px] size-1.5 shrink-0 rounded-full bg-sage-500" aria-hidden="true" />
                <span>
                  
                  <span className="font-semibold">{s.label}</span>
                  <span className="text-sage-700">  — {s.hint}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/care"
            className="mt-4 inline-flex items-center gap-0.5 text-[12.5px] font-semibold text-primary"
          >
            {tr("구강 케어 가이드 보기")}<ChevronRight className="size-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>

      <FrameSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={tr("오늘 상태 기록")}
        description={tr("{0}의 잇몸과 치석 상태를 남겨주세요.", [pet.name])}
      >
        
        <form onSubmit={submit} noValidate className="space-y-5">
          
          <Field label={tr("관찰 날짜")} htmlFor="obs-date" required error={errors.date}>
            
            <Input
              id="obs-date"
              type="date"
              value={date}
              max={todayK}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={Boolean(errors.date)}
            />
          </Field>

          <Field label={tr("관찰된 증상")} required error={errors.symptoms} hint={tr("여러 개를 선택할 수 있어요.")}>
            
            <div id="obs-symptoms" tabIndex={-1} className="grid grid-cols-2 gap-2 outline-none">
              
              {SYMPTOMS.map((s) => (
                <ChipToggle
                  key={s.id}
                  selected={symptoms.includes(s.id)}
                  onClick={() => toggleSymptom(s.id)}
                  hint={s.hint}
                  className="px-3 py-2.5"
                >
                  
                  {s.label}
                </ChipToggle>
              ))}
            </div>
          </Field>

          {symptoms.includes('none') ? (
            <p className="rounded-2xl bg-secondary/70 px-3.5 py-3 text-[12px] text-secondary-foreground">
              {tr("특이사항 없음으로 기록돼요. 심각도는 자동으로 ‘낮음’이 돼요.")}</p>
          ) : (
            <Field label={tr("심각도")} hint={tr("진료가 필요할 만큼 심각한지 판단해 주세요.")}>
              
              <Segmented<Severity>
                ariaLabel={tr("심각도 선택")}
                value={severity}
                onChange={setSeverity}
                options={[
                  { value: 'low', label: tr("낮음") },
                  { value: 'mid', label: tr("보통") },
                  { value: 'high', label: tr("높음") },
                ]}
              />
            </Field>
          )}

          <Field label={tr("메모")} htmlFor="obs-memo" hint={tr("상황을 자세히 적어두면 진료 때 도움이 돼요.")}>
            
            <Textarea
              id="obs-memo"
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              maxLength={200}
              placeholder={tr("예: 아침에 입냄새가 평소보다 강했어요. 양치 후에는 괜찮았어요.")}
            />
          </Field>

          <Button type="submit" className="h-12 w-full rounded-full text-[15px] font-semibold">
            {tr("관찰 기록 저장하기")}</Button>
        </form>
      </FrameSheet>
    </div>
  )
}
