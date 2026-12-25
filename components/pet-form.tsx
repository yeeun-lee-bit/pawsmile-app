'use client'

import { compressImage } from '@/lib/image'
import { useRef, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChipToggle, Field, Segmented } from '@/components/ui/kit'
import { CONCERNS } from '@/lib/content'
import { todayKey } from '@/lib/dates'
import type { NewPetInput, Pet, Sex } from '@/lib/types'
import { cn } from '@/lib/utils'
import { getLocale, tr } from '@/lib/i18n'
import { BREED_NAMES } from '@/lib/breeds'
import { useApp } from '@/lib/store'
import { getUnits, weightFromKg, weightToKg } from '@/lib/units'

interface PetFormProps {
  mode: 'create' | 'edit'
  initial?: Partial<Pet>
  formId?: string
  submitLabel?: string
  showConcerns?: boolean
  hideSubmit?: boolean
  onSubmit: (input: NewPetInput) => void
}

const AVATAR_PRESETS = Array.from({length:6},(_,i)=>`/images/avatar-dog-${i+1}.svg`)
const initials = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('')
const allInitials = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
function initialOf(s:string){const n=s.charCodeAt(0)-44032;return n>=0&&n<11172?allInitials[Math.floor(n/588)].replace('ㄲ','ㄱ').replace('ㄸ','ㄷ').replace('ㅃ','ㅂ').replace('ㅆ','ㅅ').replace('ㅉ','ㅈ'):''}
export function PetForm({
  mode,
  initial,
  formId,
  submitLabel,
  showConcerns = true,
  hideSubmit = false,
  onSubmit,
}: PetFormProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATAR_PRESETS[0])
  const [name, setName] = useState(initial?.name ?? '')
  const [breed, setBreed] = useState(initial?.breed ?? '')
  const [letter,setLetter]=useState('')
  const [size,setSize]=useState<Pet['size']>(initial?.size)
  const [birthDate, setBirthDate] = useState(initial?.birthDate ?? '')
  const [sex, setSex] = useState<Sex>(initial?.sex ?? 'female')
  const { state } = useApp()
  const unit = getUnits(state.settings).weight
  const initialWeight = initial?.weightKg ? String(weightFromKg(initial.weightKg, unit)) : ''
  const [weight, setWeight] = useState(initialWeight)
  const [concerns, setConcerns] = useState<string[]>(initial?.concerns ?? [])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [fileError, setFileError] = useState('')

  const toggleConcern = (id: string) => {
    setConcerns((prev) => {
      if (prev.includes(id)) return prev.filter((c) => c !== id)
      if (id === 'new') return ['new']
      return [...prev.filter((c) => c !== 'new'), id]
    })
  }

  const handleFile = (file: File | undefined) => {
    setFileError('')
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setFileError(tr("이미지 파일만 올릴 수 있어요."))
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      setFileError(tr("15MB 이하의 사진을 선택해 주세요."))
      return
    }
    compressImage(file, 640)
      .then(setAvatar)
      .catch(() => setFileError(tr("사진을 불러오지 못했어요. 다른 사진을 선택해 주세요.")))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    const trimmedName = name.trim()
    if (!trimmedName) next.name = tr("아이의 이름을 입력해 주세요.")
    else if (trimmedName.length > 12) next.name = tr("이름은 12자 이내로 적어 주세요.")

    if (!breed.trim()) next.breed = tr("견종을 입력하거나 아래에서 선택해 주세요.")

    if (!birthDate) next.birthDate = tr("생일을 선택해 주세요.")
    else if (birthDate > todayKey()) next.birthDate = tr("생일은 오늘 이후일 수 없어요.")
    else if (birthDate < '1990-01-01') next.birthDate = tr("생일을 다시 확인해 주세요.")

    const weightNum = weight.trim() ? Number(weight) : undefined
    if (weight.trim() && (!Number.isFinite(weightNum) || weightNum! <= 0 || weightToKg(weightNum!, unit) > 120)) {
      next.weight = tr("0보다 크고 120kg 이하인 숫자를 입력해 주세요.")
    }

    if (showConcerns && concerns.length === 0) {
      next.concerns = tr("걱정되는 점을 하나 이상 선택해 주세요.")
    }

    setErrors(next)
    const firstError = Object.keys(next)[0]
    if (firstError) {
      document.getElementById(`pet-${firstError}`)?.focus()
      return
    }

    onSubmit({
      name: trimmedName,
      breed: breed.trim(),
      size,
      birthDate,
      sex,
      avatar,
      concerns,
      // 값을 바꾸지 않았으면 단위 환산 오차 없이 저장된 kg 값을 그대로 둡니다.
      weightKg: weight === initialWeight ? initial?.weightKg : weightNum === undefined ? undefined : weightToKg(weightNum, unit),
    })
  }

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-5">
      
      <div>
        
        <p className="text-[12.5px] font-semibold text-foreground">{tr("프로필 사진")}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-3 pb-1">
          
          {AVATAR_PRESETS.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setAvatar(src)}
              aria-pressed={avatar === src}
              aria-label={tr("기본 프로필 사진 {0} 선택", [i + 1])}
              className={cn(
                'size-14 shrink-0 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-card outline-none transition focus-visible:ring-ring',
                avatar === src ? 'ring-primary' : 'ring-transparent hover:ring-sage-200',
              )}
            >
              
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label={tr("내 사진 올리기")}
            className={cn(
              'grid size-14 shrink-0 place-items-center rounded-full border border-dashed bg-card text-muted-foreground transition hover:border-primary hover:text-primary',
              avatar.startsWith('data:') ? 'border-primary text-primary' : 'border-input',
            )}
          >
            
            {avatar.startsWith('data:') ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt={tr("업로드한 사진")} className="size-full rounded-full object-cover" />
            ) : (
              <ImagePlus className="size-5" />
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
        </div>
        {fileError && (
          <p role="alert" className="mt-1 text-[11.5px] font-medium text-clay">
            
            {fileError}
          </p>
        )}
      </div>

      <Field label={tr("이름")} htmlFor="pet-name" required error={errors.name}>
        
        <Input
          id="pet-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={tr("예: 미루")}
          maxLength={20}
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
        />
      </Field>

      <Field label={tr("견종")} htmlFor="pet-breed" required error={errors.breed}>
        
        <Input
          id="pet-breed"
          value={breed}
          onChange={(event) => setBreed(event.target.value)}
          placeholder={tr("예: 말티푸")}
          maxLength={40}
          autoComplete="off"
          list="pet-breed-list"
          aria-invalid={Boolean(errors.breed)}
        />
        <datalist id="pet-breed-list">
          {BREED_NAMES.map(([ko, en]) => (
            <option key={en} value={getLocale() === 'en' ? en : ko} />
          ))}
        </datalist>
        <div className="mt-3 flex flex-wrap gap-1">{['',...initials].map(ch=><button type="button" key={ch} aria-pressed={letter===ch} onClick={()=>setLetter(ch)} className={cn("min-h-10 min-w-10 rounded-lg border px-2 text-sm",letter===ch?"bg-forest text-white":"bg-card")}>{ch||tr("전체")}</button>)}</div>
        <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border p-2"><div className="grid grid-cols-2 gap-1">{[...new Set([...BREED_NAMES.filter(([ko])=>!letter||initialOf(ko)===letter).map(([ko,en])=>getLocale()==='en'?en:ko),...(!letter?[tr("믹스견")]:[])])].sort((a,b)=>a.localeCompare(b,getLocale()==='en'?'en':'ko')).map(b=><button key={b} type="button" aria-pressed={breed===b} onClick={()=>setBreed(b)} className={cn("min-h-11 break-words rounded-lg px-2 text-left text-sm",breed===b?"bg-secondary font-bold":"hover:bg-muted")}>{b}</button>)}</div></div>
      </Field>
      <Field label={tr("반려견 크기")} hint={tr("선택")}>
        <div className="grid grid-cols-3 gap-2">{(['small','medium','large'] as const).map((s,i)=><button type="button" key={s} aria-pressed={size===s} onClick={()=>setSize(s)} className={cn("min-h-12 rounded-xl border text-sm font-semibold",size===s?"bg-forest text-white":"bg-card")}>{tr(["소형견","중형견","대형견"][i])}</button>)}</div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        
        <Field label={tr("생일")} htmlFor="pet-birthDate" required error={errors.birthDate}>
          
          <Input
            id="pet-birthDate"
            type="date"
            value={birthDate}
            max={todayKey()}
            min="1990-01-01"
            onChange={(event) => setBirthDate(event.target.value)}
            aria-invalid={Boolean(errors.birthDate)}
            className="px-3"
          />
        </Field>
        <Field label={tr("몸무게")} htmlFor="pet-weight" error={errors.weight} hint={tr("선택")}>
          
          <div className="relative">
            
            <Input
              id="pet-weight"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              placeholder={unit === 'lb' ? '9.3' : '4.2'}
              aria-invalid={Boolean(errors.weight)}
              className="pr-9"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] text-muted-foreground">
              
              {unit}
            </span>
          </div>
        </Field>
      </div>

      <Field label={tr("성별")}>
        
        <Segmented<Sex>
          ariaLabel={tr("성별 선택")}
          value={sex}
          onChange={setSex}
          options={[
            { value: 'female', label: tr("여아") },
            { value: 'male', label: tr("남아") },
          ]}
        />
      </Field>

      {showConcerns && (
        <Field label={tr("요즘 걱정되는 점")} required error={errors.concerns} hint={tr("맞춤 콘텐츠와 훈련 강도를 정하는 데 사용해요.")}>
          
          <div id="pet-concerns" tabIndex={-1} className="grid grid-cols-2 gap-2 outline-none">
            
            {CONCERNS.map((concern) => (
              <ChipToggle
                key={concern.id}
                selected={concerns.includes(concern.id)}
                onClick={() => toggleConcern(concern.id)}
                hint={concern.hint}
                className="px-3 py-2.5"
              >
                
                {concern.label}
              </ChipToggle>
            ))}
          </div>
        </Field>
      )}

      {!hideSubmit && (
        <Button type="submit" className="h-12 w-full rounded-full text-[15px] font-semibold">
          
          {submitLabel ?? (mode === 'create' ? tr("등록하기") : tr("저장하기"))}
        </Button>
      )}
    </form>
  )
}
