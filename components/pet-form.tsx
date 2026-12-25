'use client'

import { Wheel } from '@/components/wheel'
import { tick } from '@/components/paw-audio'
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
  const [pickerOpen,setPickerOpen]=useState(false)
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
        <div className="mt-3 flex flex-col items-center gap-3">
          <img src={avatar} alt={tr("프로필 사진")} className="size-24 rounded-full object-cover"/>
          <div className="flex flex-wrap justify-center gap-3">{AVATAR_PRESETS.map((src,i)=><button key={src} type="button" aria-label={tr("색상 {0}",[i+1])} aria-pressed={avatar===src} onClick={()=>setAvatar(src)} className={cn("size-10 rounded-full border-2",avatar===src?"border-forest ring-2 ring-forest/20":"border-white")} style={{background:['#dce9df','#f5e7d6','#e5e5f4','#f4e2e5','#e1edf3','#eee8da'][i]}}/>)}</div>
          <button type="button" onClick={()=>fileRef.current?.click()} className="flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"><ImagePlus className="size-4"/>{tr("내 사진 올리기")}</button>
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={event=>handleFile(event.target.files?.[0])}/>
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
        <button type="button" onClick={()=>setPickerOpen(!pickerOpen)} aria-expanded={pickerOpen} className="mt-2 flex min-h-12 w-full items-center justify-center rounded-xl border text-sm font-semibold">{pickerOpen?tr("선택 닫기"):tr("견종 목록에서 선택")}</button>
        {pickerOpen&&<div className="mt-2 rounded-2xl border bg-card p-3">
        <div className="flex gap-1 overflow-x-auto pb-2">{['',...initials].map(ch=><button type="button" key={ch} aria-pressed={letter===ch} onClick={()=>setLetter(ch)} className={cn("min-h-10 min-w-10 shrink-0 rounded-lg border px-2 text-sm",letter===ch?"bg-forest text-white":"bg-card")}>{ch||tr("전체")}</button>)}</div>
        <div className="relative"><div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[88px] h-11 rounded-xl bg-secondary"/><div key={letter} className="relative h-[220px] snap-y snap-mandatory overflow-y-auto py-[88px] text-center" onScroll={e=>{const el=e.currentTarget;const items=el.querySelectorAll<HTMLButtonElement>('button');const item=items[Math.round(el.scrollTop/44)];if(item?.dataset.breed&&item.dataset.breed!==breed){tick();setBreed(item.dataset.breed)}}}>{[...new Set(BREED_NAMES.filter(([ko])=>!letter||initialOf(ko)===letter).map(([ko,en])=>getLocale()==='en'?en:ko))].sort((a,b)=>a.localeCompare(b,getLocale()==='en'?'en':'ko')).map(b=><button key={b} data-breed={b} type="button" onClick={e=>{setBreed(b);e.currentTarget.scrollIntoView({block:'center',behavior:'smooth'})}} className={cn("block h-11 w-full snap-center truncate px-2 text-base",breed===b?"font-bold text-forest":"text-muted-foreground")}>{b}</button>)}</div></div>
        <button type="button" onClick={()=>setPickerOpen(false)} className="mt-2 min-h-11 w-full rounded-xl bg-forest text-white">{tr("선택 완료")}</button></div>}
      </Field>
      <Field label={tr("반려견 크기")} hint={tr("선택")}>
        <div className="grid grid-cols-3 gap-2">{(['small','medium','large'] as const).map((s,i)=><button type="button" key={s} aria-pressed={size===s} onClick={()=>setSize(s)} className={cn("min-h-12 rounded-xl border text-sm font-semibold",size===s?"bg-forest text-white":"bg-card")}>{tr(["소형견","중형견","대형견"][i])}</button>)}</div>
      </Field>

      <Field label={tr("생일")} required error={errors.birthDate}>
      <button type="button" className="text-sm text-primary" onClick={()=>setBirthDate(todayKey())}>{birthDate||tr("생일 선택")}</button>
      <div className="flex gap-1">{[0,1,2].map(i=>{const parts=(birthDate||todayKey()).split('-');const y=Number(parts[0]),m=Number(parts[1]);const max=i===0?new Date().getFullYear()-1989:i===1?12:new Date(y,m,0).getDate();const items=Array.from({length:max},(_,j)=>i===0?String(1990+j):String(j+1).padStart(2,'0'));return <Wheel key={i} label={['년','월','일'][i]} items={items} value={parts[i]} onChange={v=>{parts[i]=v;parts[2]=String(Math.min(Number(parts[2]),new Date(Number(parts[0]),Number(parts[1]),0).getDate())).padStart(2,'0');setBirthDate(parts.join('-'))}}/>})}</div>
      </Field>
      <Field label={tr("몸무게")} error={errors.weight} hint={tr("선택")}>
      <div className="flex items-center gap-2"><Wheel label={unit} items={Array.from({length:unit==='lb'?265:121},(_,i)=>String(i))} value={String(Math.floor(Number(weight)||0))} onChange={v=>setWeight(v+'.'+String(Math.round((Number(weight)||0)*10)%10))}/><span>.</span><Wheel label="0.1" items={Array.from({length:10},(_,i)=>String(i))} value={String(Math.round((Number(weight)||0)*10)%10)} onChange={v=>setWeight(String(Math.floor(Number(weight)||0))+'.'+v)}/></div><button type="button" className="text-sm text-primary" onClick={()=>setWeight('')}>{weight?weight+' '+unit+' · '+tr("입력 지우기"):tr("미입력")}</button>
      </Field>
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
