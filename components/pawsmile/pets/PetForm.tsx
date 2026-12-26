'use client'

import { useRouter } from 'next/navigation'
import { Camera, ChevronRight, ImagePlus, PawPrint, Trash2 } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { Button } from '@/components/pawsmile/Button'
import {
  CHARACTER_COLORS,
  DogCharacterSvg,
  characterLabel,
} from '@/components/pawsmile/DogAvatar'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { ConfirmSheet, Sheet } from '@/components/pawsmile/Sheet'
import { ageLabel, formatFullDate } from '@/lib/pawsmile/date'
import { compressImageFile } from '@/lib/pawsmile/image'
import {
  DOG_SIZE_LABELS,
  GENDER_LABELS,
  NEUTERED_LABELS,
} from '@/lib/pawsmile/labels'
import { josa } from '@/lib/pawsmile/korean'
import { usePawsmile } from '@/lib/pawsmile/store'
import type {
  CharacterColor,
  DogSize,
  Gender,
  Neutered,
  Pet,
  PetInput,
  PetPhoto,
} from '@/lib/pawsmile/types'
import { cn } from '@/lib/utils'
import { BreedPickerSheet } from './BreedPickerSheet'
import { BirthPickerSheet, WeightPickerSheet } from './ValuePickerSheets'

const inputClass =
  'h-12 w-full rounded-[16px] border border-line bg-card px-4 text-[15px] text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15'

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="px-1 text-[13px] font-bold tracking-[-0.01em] text-primary/90">{title}</h2>
      <div className="mt-2 overflow-hidden rounded-[22px] border border-line bg-card">{children}</div>
    </section>
  )
}

function LinkRow({
  title,
  value,
  placeholder,
  onClick,
}: {
  title: string
  value: string
  placeholder: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
    >
      <span className="shrink-0 text-[15px] font-medium text-foreground">{title}</span>
      <span className="flex min-w-0 items-center gap-1.5">
        <span
          className={cn(
            'truncate text-[15px]',
            value ? 'font-semibold text-foreground' : 'text-muted-foreground',
          )}
        >
          {value || placeholder}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
      </span>
    </button>
  )
}

function ChoiceRow<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string
  options: { value: T; label: string }[]
  value: T
  onChange: (next: T) => void
}) {
  return (
    <div className="px-4 py-3.5">
      <p id={`choice-${title}`} className="text-[13px] font-medium text-muted-foreground">
        {title}
      </p>
      <div role="group" aria-labelledby={`choice-${title}`} className="mt-2.5 flex gap-2">
        {options.map((option) => {
          const selected = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? ('' as T) : option.value)}
              className={cn(
                'pressable min-h-11 flex-1 rounded-[14px] border px-2 text-[14px] font-semibold transition-colors',
                selected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-line bg-background text-muted-foreground',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function PetForm({ pet }: { pet?: Pet }) {
  const router = useRouter()
  const { data, addPet, updatePet, deletePet, notify } = usePawsmile()
  const editing = Boolean(pet)
  // 첫 아이를 등록할 때만 처음 실행 때 고른 사진을 이어받는다. 둘째부터는 다른 아이의 사진이 섞이지 않게 비워 둔다.
  const first = !pet && data.pets.length === 0
  const carried: PetPhoto | null = first && data.heroPhoto ? { kind: 'image', dataUrl: data.heroPhoto } : null

  const [name, setName] = useState(pet?.name ?? '')
  const [breed, setBreed] = useState(pet?.breed ?? '')
  const [gender, setGender] = useState<Gender>(pet?.gender ?? '')
  const [birthDate, setBirthDate] = useState(pet?.birthDate ?? '')
  const [weightKg, setWeightKg] = useState<number | null>(pet?.weightKg ?? null)
  const [size, setSize] = useState<DogSize>(pet?.size ?? '')
  const [neutered, setNeutered] = useState<Neutered>(pet?.neutered ?? '')
  const [photo, setPhoto] = useState<PetPhoto | null>(pet?.photo ?? carried)

  const [photoSheet, setPhotoSheet] = useState(false)
  const [breedSheet, setBreedSheet] = useState(false)
  const [birthSheet, setBirthSheet] = useState(false)
  const [weightSheet, setWeightSheet] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const cameraRef = useRef<HTMLInputElement>(null)
  const albumRef = useRef<HTMLInputElement>(null)

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const dataUrl = await compressImageFile(file, { maxSize: 1200, quality: 0.82 })
      setPhoto({ kind: 'image', dataUrl })
      // 등록(저장) 버튼을 누르기 전까지는 사진을 폼의 임시 상태에만 둔다.
      setPhotoSheet(false)
      notify('사진을 준비했어요.')
    } catch {
      notify('사진을 불러오지 못했어요. 다른 사진을 선택해 주세요.')
    } finally {
      setBusy(false)
      input.value = ''
    }
  }

  const chooseCharacter = (color: CharacterColor) => {
    setPhoto({ kind: 'character', color })
    setPhotoSheet(false)
  }

  const clearPhoto = () => {
    setPhoto(null)
    setPhotoSheet(false)
  }

  const submit = () => {
    const input: PetInput = {
      name,
      breed,
      gender,
      birthDate,
      weightKg,
      size,
      neutered,
      photo,
    }
    if (pet) {
      updatePet(pet.id, input)
      notify('우리 아이 정보를 저장했어요.')
      if (window.history.length > 1) router.back() // 홈이나 우리집, 들어온 화면으로
      else router.push('/ourhome')
      return
    }
    const created = addPet(input)
    notify(`${josa(created.name.trim() || '우리 아이', '을', '를')} 등록했어요.`)
    router.push('/')
  }

  const character = photo?.kind === 'character' ? photo.color : null
  const photoPreview = photo?.kind === 'image' ? photo.dataUrl : null

  return (
    <div className="screen-enter px-5 pb-[calc(7.5rem+env(safe-area-inset-bottom))]">
      <PageHeader title={editing ? '우리 아이 정보' : '우리 아이 등록'} backHref="/ourhome" />

      <div className="mt-5 flex flex-col items-center">
        <div className="relative">
          <span className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-oat-soft ring-1 ring-line/70">
            {photoPreview ? (
              <img src={photoPreview} alt="우리 아이 프로필 사진" className="h-full w-full object-cover object-[center_22%]" />
            ) : character ? (
              <DogCharacterSvg color={character} />
            ) : (
              <PawPrint className="h-11 w-11 text-primary/40" aria-hidden="true" strokeWidth={1.7} />
            )}
          </span>
          <button
            type="button"
            onClick={() => setPhotoSheet(true)}
            disabled={busy}
            aria-label="사진 선택"
            className="pressable absolute -bottom-0.5 -right-0.5 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-background bg-primary text-primary-foreground shadow-[0_10px_20px_-10px_rgba(54,92,72,0.8)]"
          >
            <Camera className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <div
          role="group"
          aria-label="기본 캐릭터 색상"
          className="mt-4 flex items-center gap-2"
        >
          {CHARACTER_COLORS.map((item) => {
            const selected = character === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                aria-label={`${item.label} 캐릭터`}
                onClick={() => chooseCharacter(item.id)}
                disabled={busy}
                className={cn(
                  'pressable h-11 w-11 overflow-hidden rounded-full border-2 transition-all',
                  selected ? 'border-primary scale-105' : 'border-transparent opacity-80',
                )}
              >
                <DogCharacterSvg color={item.id} />
              </button>
            )
          })}
        </div>
        <button
          type="button"
          aria-pressed={photo === null}
          disabled={busy}
          onClick={clearPhoto}
          className={cn(
            'pressable mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors disabled:opacity-50',
            photo === null ? 'border-primary bg-sage-soft text-primary' : 'border-line bg-card text-muted-foreground',
          )}
        >
          <PawPrint className="h-4 w-4 shrink-0" aria-hidden="true" />
          {editing ? '사진·캐릭터 사용 안 함' : '사진·캐릭터 없이 등록'}
        </button>
        <p className="mt-2.5 text-center text-[12px] leading-relaxed text-muted-foreground">
          {photoPreview
            ? '사진은 이 기기에만 저장돼요.'
            : character
              ? `${characterLabel(character)} 캐릭터로 표시돼요.`
              : '아무것도 선택하지 않아도 기본 발바닥 아이콘으로 표시돼요.'}
        </p>
      </div>

      <Group title="기본 정보">
        <div className="px-4 py-3.5">
          <label htmlFor="pet-name" className="text-[13px] font-medium text-muted-foreground">
            이름
          </label>
          <input
            id="pet-name"
            value={name}
            onChange={(event) => setName(event.target.value.slice(0, 24))}
            placeholder="예: 보리"
            autoComplete="off"
            maxLength={24}
            className={cn(inputClass, 'mt-2')}
          />
        </div>
        <div className="border-t border-line/80">
          <LinkRow
            title="견종"
            value={breed}
            placeholder="선택해 주세요"
            onClick={() => setBreedSheet(true)}
          />
        </div>
        <div className="border-t border-line/80">
          <ChoiceRow<Gender>
            title="성별"
            value={gender}
            onChange={setGender}
            options={[
              { value: 'male', label: GENDER_LABELS.male },
              { value: 'female', label: GENDER_LABELS.female },
            ]}
          />
        </div>
      </Group>

      <Group title="함께한 시간">
        <LinkRow
          title="생일"
          value={birthDate ? `${formatFullDate(birthDate)} · ${ageLabel(birthDate) ?? ''}` : ''}
          placeholder="잘 모르겠어요"
          onClick={() => setBirthSheet(true)}
        />
        <div className="border-t border-line/80">
          <LinkRow
            title="몸무게"
            value={weightKg ? `${weightKg} kg` : ''}
            placeholder="아직 몰라요"
            onClick={() => setWeightSheet(true)}
          />
        </div>
      </Group>

      <Group title="아이에 대해">
        <ChoiceRow<DogSize>
          title="크기"
          value={size}
          onChange={setSize}
          options={[
            { value: 'small', label: DOG_SIZE_LABELS.small },
            { value: 'medium', label: DOG_SIZE_LABELS.medium },
            { value: 'large', label: DOG_SIZE_LABELS.large },
          ]}
        />
        <div className="border-t border-line/80">
          <ChoiceRow<Neutered>
            title="중성화"
            value={neutered}
            onChange={setNeutered}
            options={[
              { value: 'yes', label: NEUTERED_LABELS.yes },
              { value: 'no', label: NEUTERED_LABELS.no },
              { value: 'unknown', label: '모르겠어요' },
            ]}
          />
        </div>
      </Group>

      <p className="mt-4 px-1 text-[12px] leading-relaxed text-muted-foreground">
        이름과 정보는 비워두어도 저장할 수 있어요. 나중에 언제든 채워 넣으세요.
      </p>

      {editing ? (
        <Button
          variant="outline"
          className="mt-6 w-full border-clay/30 text-clay"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          우리 아이 삭제
        </Button>
      ) : null}

      <div className="fixed inset-x-0 bottom-[var(--keyboard,0px)] z-40 mx-auto w-full max-w-[430px] border-t border-line/70 bg-background/92 px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3 backdrop-blur-xl">
        <Button size="lg" className="w-full" onClick={submit} disabled={busy}>
          {editing ? '저장하기' : '등록하기'}
        </Button>
      </div>

      <Sheet
        open={photoSheet}
        onClose={() => {
          if (!busy) setPhotoSheet(false)
        }}
        title="사진 가져오기"
        description="지금 찍거나 앨범에서 우리 아이 사진을 골라 주세요."
      >
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => cameraRef.current?.click()}
            className="pressable flex min-h-[68px] w-full items-center gap-3 rounded-[20px] bg-sage-soft px-4 py-3 text-left disabled:opacity-50"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-[15px] font-semibold text-foreground">사진 촬영</span>
            <ChevronRight className="h-5 w-5 shrink-0 text-primary/60" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => albumRef.current?.click()}
            className="pressable flex min-h-[68px] w-full items-center gap-3 rounded-[20px] border border-line bg-card px-4 py-3 text-left disabled:opacity-50"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-oat-soft text-primary">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-[15px] font-semibold text-foreground">
              앨범에서 선택
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
          </button>
          <Button
            variant="outline"
            className="w-full"
            disabled={busy}
            onClick={clearPhoto}
          >
            <PawPrint className="h-4 w-4" aria-hidden="true" />
            사진 없이 계속
          </Button>
        </div>

        {busy ? (
          <p role="status" className="mt-4 flex items-center justify-center gap-2 text-[14px] text-muted-foreground">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            사진을 준비하고 있어요
          </p>
        ) : null}

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-label="사진 촬영"
          onChange={handleFile}
        />
        <input
          ref={albumRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-label="앨범에서 사진 선택"
          onChange={handleFile}
        />
      </Sheet>

      <BreedPickerSheet
        open={breedSheet}
        onClose={() => setBreedSheet(false)}
        value={breed}
        onSelect={setBreed}
      />
      <BirthPickerSheet
        open={birthSheet}
        onClose={() => setBirthSheet(false)}
        value={birthDate}
        onSelect={setBirthDate}
      />
      <WeightPickerSheet
        open={weightSheet}
        onClose={() => setWeightSheet(false)}
        value={weightKg}
        onSelect={setWeightKg}
      />

      <ConfirmSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          if (!pet) return
          deletePet(pet.id)
          notify('우리 아이 정보와 기록을 삭제했어요.')
          router.push('/ourhome')
        }}
        title={`${josa(pet?.name.trim() || '우리 아이', '을', '를')} 삭제할까요?`}
        description="이 아이의 양치 기록, 관찰 기록, 미소 사진이 함께 삭제되며 되돌릴 수 없어요."
        confirmLabel="삭제하기"
        cancelLabel="취소"
      />
    </div>
  )
}
