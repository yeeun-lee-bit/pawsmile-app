'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Image as ImageIcon,
  ListChecks,
  PawPrint,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChipToggle, Field, Toggle } from '@/components/ui/kit'
import { PetForm } from '@/components/pet-form'
import { CONCERNS, SYMPTOM_LABEL } from '@/lib/content'
import { ageLabel, getStage, stageLabel } from '@/lib/dates'
import { useApp } from '@/lib/store'
import type { NewPetInput } from '@/lib/types'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'
import { getUnits, weightText } from '@/lib/units'

const STEPS = [
  {
    eyebrow: 'STEP 01 · ABOUT',
    title: tr("우리 아이를 소개해 주세요"),
    desc: tr("이름과 생일을 알려주면 나이에 맞는 관리 단계를 정해 드려요."),
  },
  {
    eyebrow: 'STEP 02 · CONCERN',
    title: tr("어떤 점이 걱정되나요?"),
    desc: tr("지금 가장 신경 쓰이는 부분을 모두 골라 주세요. 맞춤 콘텐츠를 추천해 드려요."),
  },
  {
    eyebrow: 'STEP 03 · ROUTINE',
    title: tr("양치 루틴을 정해요"),
    desc: tr("매일 같은 시간에 닦으면 습관이 자리 잡아요. 기기 알림은 준비 중이라 설정만 저장돼요."),
  },
  {
    eyebrow: 'STEP 04 · READY',
    title: tr("준비가 끝났어요"),
    desc: tr("등록하면 4주 양치 적응 훈련이 함께 시작돼요."),
  },
]

export default function OnboardingPage() {
  const router = useRouter()
  const { state, actions } = useApp()
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<Partial<NewPetInput>>({})
  const [concerns, setConcerns] = useState<string[]>([])
  const [concernError, setConcernError] = useState('')
  const [reminderOn, setReminderOn] = useState(true)
  const [reminderTime, setReminderTime] = useState('21:30')
  const [photoReminder, setPhotoReminder] = useState(true)
  const [saving, setSaving] = useState(false)

  const toggleConcern = (id: string) => {
    setConcernError('')
    setConcerns((prev) => {
      if (prev.includes(id)) return prev.filter((c) => c !== id)
      if (id === 'new') return ['new']
      return [...prev.filter((c) => c !== 'new'), id]
    })
  }

  const goBack = () => setStep((s) => Math.max(0, s - 1))

  const nextFromConcern = () => {
    if (concerns.length === 0) {
      setConcernError(tr("걱정되는 점을 하나 이상 선택해 주세요."))
      return
    }
    setDraft((d) => ({ ...d, concerns }))
    setStep(2)
  }

  const finish = () => {
    if (!draft.name || !draft.breed || !draft.birthDate || saving) return
    setSaving(true)
    const pet = actions.addPet({
      name: draft.name,
      breed: draft.breed,
      birthDate: draft.birthDate,
      sex: draft.sex ?? 'female',
      avatar: draft.avatar ?? '/images/avatar-dog-1.svg',
      concerns: draft.concerns ?? concerns,
      weightKg: draft.weightKg,
      size: draft.size,
    })
    actions.updateSettings({
      brushingReminder: reminderOn,
      brushingTime: reminderTime || '21:30',
      photoReminder,
    })
    toast.success(tr("{0}의 건강 기록을 시작해요", [pet.name]), {
      description: tr("홈에서 오늘의 미션을 확인해 보세요."),
    })
    let destination = '/home'
    try { const saved = sessionStorage.getItem('pawsmile.return'); sessionStorage.removeItem('pawsmile.return'); if (saved && /^\/(records(?:\/|$)|capture(?:\/|$)|care(?:\/|$)|my(?:\/|$))/.test(saved)) destination = saved } catch {}
    router.push(destination)
  }

  const copy = STEPS[step]

  return (
    <div className="flex min-h-full flex-col">
      
      <header className="safe-top sticky top-0 z-20 bg-background/88 px-5 pb-3 backdrop-blur-md">
        
        <div className="flex items-center justify-between">
          
          {step === 0 ? (
            <Link
              href="/home"
              aria-label={tr("브랜드 소개로 돌아가기")}
              className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted"
            >
              
              <ArrowLeft className="size-[18px]" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={goBack}
              aria-label={tr("이전 단계")}
              className="grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
            >
              
              <ArrowLeft className="size-[18px]" />
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-muted-foreground tabular-nums">
            
            <PawPrint className="size-3.5 text-primary" aria-hidden="true" />
            {String(step + 1).padStart(2, '0')} / 04
          </span>
        </div>
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-1 flex-1 rounded-full transition-colors duration-300',
                i <= step ? 'bg-primary' : 'bg-muted',
              )}
            />
          ))}
        </div>
      </header>

      <div key={step} className="anim-rise flex-1 px-5 pt-5">
        
        <p className="text-[10px] font-semibold tracking-[0.22em] text-sage-500">{copy.eyebrow}</p>
        <h1 className="mt-1.5 text-[25px] font-bold leading-[1.25] tracking-tight text-balance">
          
          {copy.title}
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{copy.desc}</p>

        {step === 0 && (
          <div className="mt-6">
            
            <PetForm
              mode="create"
              formId="onboarding-pet-form"
              initial={draft}
              showConcerns={false}
              hideSubmit
              onSubmit={(input) => {
                setDraft(input)
                setStep(1)
              }}
            />
          </div>
        )}

        {step === 1 && (
          <div className="mt-6">
            
            <div
              id="onboarding-concerns"
              tabIndex={-1}
              role="group"
              aria-label={tr("걱정되는 점 선택")}
              className="grid grid-cols-2 gap-2 outline-none"
            >
              
              {CONCERNS.map((concern) => (
                <ChipToggle
                  key={concern.id}
                  selected={concerns.includes(concern.id)}
                  onClick={() => toggleConcern(concern.id)}
                  hint={concern.hint}
                >
                  
                  {concern.label}
                </ChipToggle>
              ))}
            </div>
            {concernError && (
              <p role="alert" className="mt-3 text-[12px] font-medium text-clay">
                
                {concernError}
              </p>
            )}
            <div className="mt-5 flex items-start gap-3 rounded-[1.4rem] bg-secondary/70 p-4">
              
              <ListChecks className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-[12.5px] leading-relaxed text-secondary-foreground">
                {tr("선택한 고민에 맞춰")}{' '}<span className="font-semibold">{tr("양치 적응 훈련 강도")}</span>{tr("와")}<span className="font-semibold"> {' '}{tr("구강 교육 콘텐츠")}</span>{tr("를 추천해 드려요. 나중에 언제든 바꿀 수 있어요.")}</p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 space-y-3">
            
            <div className="rounded-[1.5rem] border border-border/80 bg-card p-4">
              
              <div className="flex items-start justify-between gap-4">
                
                <div className="flex items-start gap-3">
                  
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    
                    <BellRing className="size-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    
                    <label htmlFor="onboarding-brushing-toggle" className="text-[14px] font-bold">
                      {tr("매일 양치 알림")}</label>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                      {tr("알림은 준비 중이에요")}</p>
                  </div>
                </div>
                <Toggle
                  id="onboarding-brushing-toggle"
                  checked={reminderOn}
                  onChange={setReminderOn}
                  label={tr("매일 양치 알림")}
                />
              </div>
              {reminderOn && (
                <Field label={tr("알림 시간")} htmlFor="onboarding-time" className="mt-4">
                  
                  <Input
                    id="onboarding-time"
                    type="time"
                    value={reminderTime}
                    onChange={(event) => setReminderTime(event.target.value)}
                  />
                </Field>
              )}
            </div>

            <div className="rounded-[1.5rem] border border-border/80 bg-card p-4">
              
              <div className="flex items-start justify-between gap-4">
                
                <div className="flex items-start gap-3">
                  
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    
                    <ImageIcon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    
                    <label htmlFor="onboarding-photo-toggle" className="text-[14px] font-bold">
                      {tr("구강 사진 리마인더")}</label>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                      {tr("일주일에 한 번, 잇몸 변화를 사진으로 남겨요")}</p>
                  </div>
                </div>
                <Toggle
                  id="onboarding-photo-toggle"
                  checked={photoReminder}
                  onChange={setPhotoReminder}
                  label={tr("구강 사진 리마인더")}
                />
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[1.4rem] bg-secondary/70 p-4">
              
              <ListChecks className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-[12.5px] leading-relaxed text-secondary-foreground">
                {tr("4주 양치 적응 훈련이 함께 시작돼요. 첫 단계는 간식으로 손 냄새를 익히는 것부터, 하루 1분이면 충분해요.")}</p>
            </div>
          </div>
        )}

        {step === 3 && draft.name && (
          <div className="mt-6">
            
            <div className="overflow-hidden rounded-[1.8rem] border border-border/80 bg-card">
              
              <div className="flex items-center gap-4 p-4">
                
                <span className="size-20 shrink-0 overflow-hidden rounded-[1.4rem] bg-sage-100 ring-1 ring-border">
                  
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={draft.avatar ?? '/images/avatar-dog-1.svg'}
                    alt={tr("{0} 프로필 사진", [draft.name])}
                    className="size-full object-cover"
                  />
                </span>
                <div className="min-w-0">
                  
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-sage-500">
                    
                    {stageLabel(getStage(draft.birthDate ?? ''))} · {ageLabel(draft.birthDate ?? '')}
                  </p>
                  <p className="mt-0.5 text-[22px] font-bold leading-tight tracking-tight">
                    
                    {draft.name}
                  </p>
                  <p className="text-[13px] text-muted-foreground">
                    
                    {draft.breed}
                    {draft.weightKg ? ` · ${weightText(draft.weightKg, getUnits(state.settings).weight)}` : ''} ·{' '}
                    {draft.sex === 'male' ? tr("남아") : tr("여아")}
                  </p>
                </div>
              </div>
              <dl className="space-y-3 border-t border-border/70 px-4 py-4 text-[13px]">
                
                <div className="flex justify-between gap-4">
                  
                  <dt className="text-muted-foreground">{tr("걱정되는 점")}</dt>
                  <dd className="text-right font-medium">
                    
                    {(draft.concerns ?? []).map((c) => CONCERNS.find((x) => x.id === c)?.label ?? SYMPTOM_LABEL[c] ?? c).join(', ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  
                  <dt className="text-muted-foreground">{tr("양치 알림")}</dt>
                  <dd className="text-right font-medium">
                    
                    {reminderOn ? tr("매일 {0}", [reminderTime]) : tr("사용하지 않음")}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  
                  <dt className="text-muted-foreground">{tr("사진 리마인더")}</dt>
                  <dd className="text-right font-medium">{photoReminder ? tr("주 1회") : tr("사용하지 않음")}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  
                  <dt className="text-muted-foreground">{tr("훈련 프로그램")}</dt>
                  <dd className="text-right font-medium">{tr("4주 · 8단계 시작")}</dd>
                </div>
              </dl>
            </div>
            <p className="mt-4 text-center text-[12px] leading-relaxed text-muted-foreground">
              {tr("언제든")}{' '}<span className="font-semibold text-foreground">MY</span>{tr("에서 정보를 수정하거나 기록을 내보낼 수 있어요.")}</p>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 z-20 mt-4 bg-background/92 px-5 pb-5 pt-3 backdrop-blur-md">
        
        {step === 0 && (
          <>
            
            <Button
              type="submit"
              form="onboarding-pet-form"
              className="h-13 w-full rounded-full text-[15px] font-semibold"
            >
              {tr("다음")}<ArrowRight className="size-[18px]" />
            </Button>
            <p className="mt-2 text-center text-[11.5px] text-muted-foreground">
              {tr("입력한 정보는 MY에서 언제든 수정할 수 있어요.")}</p>
          </>
        )}
        {step === 1 && (
          <Button
            type="button"
            onClick={nextFromConcern}
            className="h-13 w-full rounded-full text-[15px] font-semibold"
          >
            {tr("다음")}<ArrowRight className="size-[18px]" />
          </Button>
        )}
        {step === 2 && (
          <Button
            type="button"
            onClick={() => setStep(3)}
            className="h-13 w-full rounded-full text-[15px] font-semibold"
          >
            {tr("다음")}<ArrowRight className="size-[18px]" />
          </Button>
        )}
        {step === 3 && (
          <Button
            type="button"
            onClick={finish}
            disabled={saving}
            className="h-13 w-full rounded-full text-[15px] font-semibold"
          >
            
            {saving ? tr("등록하는 중…") : tr("PAWSMILE 시작하기")}
            {!saving && <PawPrint className="size-[18px]" />}
          </Button>
        )}
      </div>
    </div>
  )
}
