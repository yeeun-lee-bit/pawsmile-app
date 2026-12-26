'use client'

import Link from 'next/link'
import {
  Award,
  Camera,
  ImagePlus,
  ChevronRight,
  FileText,
  PawPrint,
  Plus,
  Settings,
} from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { PetAvatar } from '@/components/pawsmile/DogAvatar'
import { Button, ButtonLink } from '@/components/pawsmile/Button'
import { LegalSheets, type LegalKey } from '@/components/pawsmile/LegalSheets'
import { Sheet } from '@/components/pawsmile/Sheet'
import { ToothIcon } from '@/components/pawsmile/Brand'
import { compressImageFile } from '@/lib/pawsmile/image'
import { ageLabel } from '@/lib/pawsmile/date'
import { caregiverTitle, josa } from '@/lib/pawsmile/korean'
import { DOG_SIZE_LABELS } from '@/lib/pawsmile/labels'
import { getBestStreak, getBrushedDates, getFamilyStats, getNextBadge, getStreak } from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'

export function OurHomeClient() {
  const { data, activePet, activePetId, setActivePet, setCaregiverName, setCaregiverPhoto, notify } = usePawsmile()
  const [nameOpen, setNameOpen] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [photoOpen, setPhotoOpen] = useState(false)
  const [photoDraft, setPhotoDraft] = useState<string | null>(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const albumRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [legal, setLegal] = useState<LegalKey>(null)

  const stats = getFamilyStats(data)
  const caregiver = data.caregiverName.trim()
  // 배지는 가족 전체의 최고 기록으로 받고, 남은 일수는 지금 함께하는 아이의 연속으로 센다.
  const dates = getBrushedDates(data, activePetId)
  const nextBadge = getNextBadge(Math.max(stats.bestStreak, getBestStreak(dates)), getStreak(dates))
  const earnedBadges = stats.badges.filter((badge) => badge.earned).length

  const petName = activePet?.name.trim()
  const intro = petName
    ? stats.totalDays > 0
      ? `${josa(petName, '과', '와')} 함께한 ${stats.totalDays}일의 건강한 습관`
      : `${josa(petName, '과', '와')} 함께하는 소중한 일상`
    : '매일의 양치, 더 오래 함께하는 시간'

  const openNameSheet = () => {
    setNameDraft(data.caregiverName)
    setNameOpen(true)
  }

  const saveName = () => {
    setCaregiverName(nameDraft)
    setNameOpen(false)
    notify(nameDraft.trim() ? '보호자 닉네임을 저장했어요.' : '보호자 닉네임을 비웠어요.')
  }

  const openPhotoSheet = () => {
    setPhotoDraft(data.caregiverPhoto)
    setPhotoOpen(true)
  }

  const handlePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setPhotoBusy(true)
    try {
      setPhotoDraft(await compressImageFile(file, { maxSize: 800, quality: 0.82 }))
    } catch {
      notify('사진을 불러오지 못했어요. 다른 사진을 선택해 주세요.')
    } finally {
      setPhotoBusy(false)
      input.value = ''
    }
  }

  const savePhoto = () => {
    setCaregiverPhoto(photoDraft)
    setPhotoOpen(false)
    notify(photoDraft ? '보호자 사진을 저장했어요.' : '기본 프로필로 변경했어요.')
  }

  return (
    <div className="screen-enter px-5 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <header className="flex items-center justify-between gap-3 py-2">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">함께하는 공간</p>
          <h1 className="mt-1 font-sans font-semibold text-[28px] leading-[1.25] tracking-[-0.025em] text-foreground">
            우리집
          </h1>
        </div>
        <Link
          href="/settings"
          aria-label="설정"
          className="pressable flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-foreground"
        >
          <Settings className="h-[19px] w-[19px]" aria-hidden="true" />
        </Link>
      </header>

      <section
        aria-labelledby="caregiver-heading"
        className="mt-3 overflow-hidden rounded-[26px] bg-primary px-5 pb-5 pt-5 text-primary-foreground shadow-[0_18px_40px_-24px_rgba(54,92,72,0.7)]"
      >
        <div className="flex items-center justify-between gap-3">
          <p id="caregiver-heading" className="text-[12px] font-semibold text-primary-foreground/90">
            보호자
          </p>
          <button
            type="button"
            onClick={openNameSheet}
            className="pressable min-h-9 rounded-full border border-white/20 px-3 text-[13px] font-medium text-primary-foreground/90"
          >
            {caregiver ? '닉네임 변경' : '닉네임 정하기'}
          </button>
        </div>
        <div className="mt-2.5 flex items-center gap-3.5">
          <button type="button" aria-label="보호자 사진 변경" onClick={openPhotoSheet}
            className="pressable relative h-20 w-20 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            {data.caregiverPhoto ? (
              <img src={data.caregiverPhoto} alt="보호자 프로필 사진" className="h-full w-full rounded-full object-cover ring-2 ring-white/25" />
            ) : (
              <PetAvatar key={activePetId ?? 'none'} pet={activePet} size="lg" decorative className="screen-fade ring-2 ring-white/25" />
            )}
            <span className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-primary bg-card text-primary">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="break-words font-sans font-semibold text-[23px] leading-[1.35] tracking-[-0.03em]">
              {caregiverTitle(caregiver)}
            </p>
            <p className="mt-1 text-pretty text-[13px] leading-relaxed text-primary-foreground/90">{intro}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1 rounded-[18px] bg-white/10 px-2 py-3">
          <div className="flex-1 text-center">
            <p className="tabular text-[19px] font-bold leading-none text-primary-foreground">
              {stats.totalSessions}
            </p>
            <p className="mt-1.5 text-[12px] text-primary-foreground/90">함께한 양치</p>
          </div>
          <span className="h-7 w-px bg-white/15" aria-hidden="true" />
          <div className="flex-1 text-center">
            <p className="tabular text-[19px] font-bold leading-none text-primary-foreground">
              {stats.bestStreak}
            </p>
            <p className="mt-1.5 text-[12px] text-primary-foreground/90">최고 연속 일수</p>
          </div>
          <span className="h-7 w-px bg-white/15" aria-hidden="true" />
          <div className="flex-1 text-center">
            <p className="tabular text-[19px] font-bold leading-none text-primary-foreground">
              {earnedBadges}
              <span className="ml-0.5 text-[12px] font-semibold text-primary-foreground/90">
                /{stats.badges.length}
              </span>
            </p>
            <p className="mt-1.5 text-[12px] text-primary-foreground/90">스마일 배지</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="pets-heading" className="mt-7">
        <div className="flex items-end justify-between gap-3 px-0.5">
          <h2
            id="pets-heading"
            className="text-[17px] font-bold tracking-[-0.02em] text-foreground"
          >
            우리 아이들
          </h2>
          {data.pets.length > 0 ? (
            <span className="text-[13px] text-muted-foreground">{data.pets.length}명</span>
          ) : null}
        </div>

        {data.pets.length === 0 ? (
          <div className="mt-3 rounded-[24px] border border-dashed border-line bg-card/70 px-5 py-7 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-primary">
              <PawPrint className="h-[24px] w-[24px]" aria-hidden="true" />
            </span>
            <p className="mt-3 text-[15px] font-semibold text-foreground">아직 등록한 아이가 없어요</p>
            <p className="mx-auto mt-1.5 max-w-[250px] text-pretty text-[13px] leading-relaxed text-muted-foreground">
              지금도 양치와 관찰 기록은 그대로 저장돼요. 이름과 사진을 더하면 기록이 아이별로
              나뉘어 쌓여요.
            </p>
            <ButtonLink href="/pets/new" size="md" className="mt-4 w-full">
              <Plus className="h-4 w-4" aria-hidden="true" />
              우리 아이 등록하기
            </ButtonLink>
          </div>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {data.pets.map((pet) => {
              const active = pet.id === activePet?.id
              const meta = [
                pet.breed,
                pet.size ? DOG_SIZE_LABELS[pet.size] : '',
                ageLabel(pet.birthDate),
              ]
                .filter(Boolean)
                .join(' · ')
              return (
                <li
                  key={pet.id}
                  className={cn(
                    'flex items-center gap-3 rounded-[22px] border bg-card p-3',
                    active ? 'border-primary/35' : 'border-line',
                  )}
                >
                  <Link
                    href={`/pets/edit?id=${encodeURIComponent(pet.id)}`}
                    className="pressable flex min-w-0 flex-1 items-center gap-3"
                    aria-label={`${pet.name || '우리 아이'} 정보 수정`}
                  >
                    <PetAvatar pet={pet} size="md" decorative />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[16px] font-bold tracking-[-0.02em] text-foreground">
                          {pet.name.trim() || '우리 아이'}
                        </span>
                        {active ? (
                          <span className="shrink-0 rounded-full bg-sage-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                            함께하는 중
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                        {meta || '정보를 더 채워보세요'}
                      </span>
                    </span>
                  </Link>
                  {active ? (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-primary">
                      <ToothIcon className="h-[20px] w-[20px]" />
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActivePet(pet.id)
                        notify(`${josa(pet.name.trim() || '우리 아이', '과', '와')} 함께할게요.`)
                      }}
                      className="pressable min-h-11 shrink-0 rounded-full border border-line px-3.5 text-[13px] font-semibold text-foreground"
                    >
                      함께하기
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        {data.pets.length > 0 ? (
          <ButtonLink href="/pets/new" variant="outline" size="md" className="mt-2.5 w-full">
            <Plus className="h-4 w-4" aria-hidden="true" />
            우리 아이 추가
          </ButtonLink>
        ) : null}
      </section>

      <section aria-labelledby="badges-heading" className="mt-7">
        <div className="flex items-end justify-between gap-3 px-0.5">
          <h2
            id="badges-heading"
            className="text-[17px] font-bold tracking-[-0.02em] text-foreground"
          >
            스마일 배지
          </h2>
          <span className="text-[13px] text-muted-foreground">
            {earnedBadges}/{stats.badges.length}
          </span>
        </div>
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {stats.badges.map((badge) => (
            <li
              key={badge.id}
              className={cn(
                'rounded-[20px] border px-2 py-3.5 text-center',
                badge.earned ? 'border-oat/70 bg-oat-soft' : 'border-line bg-card/60',
              )}
            >
              <span
                className={cn(
                  'mx-auto flex h-10 w-10 items-center justify-center rounded-full',
                  badge.earned ? 'bg-card text-primary' : 'bg-muted text-muted-foreground/50',
                )}
                aria-hidden="true"
              >
                <Award className="h-[20px] w-[20px]" />
              </span>
              <span
                className={cn(
                  'mt-2 block text-[12px] font-semibold leading-tight',
                  badge.earned ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {badge.threshold}일
              </span>
              <span className="sr-only">
                {badge.name} 배지, {badge.earned ? '획득' : `${badge.threshold}일 연속 양치에 획득`}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 px-0.5 text-[13px] leading-relaxed text-muted-foreground">
          {nextBadge
            ? `${nextBadge.badge.name}까지 연속 ${nextBadge.remaining}일 남았어요. 하루에 한 번만 기록해도 이어져요.`
            : '스마일 배지를 모두 모았어요.'}
        </p>
      </section>

      <section aria-labelledby="manage-heading" className="mt-7">
        <h2 id="manage-heading" className="sr-only">
          기록과 설정
        </h2>
        <ul className="overflow-hidden rounded-[22px] border border-line bg-card">
          <li>
            <Link
              href="/report"
              className="pressable flex min-h-[62px] items-center gap-3 px-4 py-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-soft text-primary">
                <FileText className="h-[19px] w-[19px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-foreground">건강 리포트</span>
                <span className="mt-0.5 block text-[13px] text-muted-foreground">
                  진료 전에 보여드리는 기록
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
            </Link>
          </li>
          <li className="border-t border-line/80">
            <Link
              href="/settings"
              className="pressable flex min-h-[62px] items-center gap-3 px-4 py-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-oat-soft text-primary">
                <Settings className="h-[19px] w-[19px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-foreground">설정</span>
                <span className="mt-0.5 block text-[13px] text-muted-foreground">
                  양치 시간, 소리, 데이터 관리
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </section>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pb-2 text-[12px] text-muted-foreground">
        <button
          type="button"
          onClick={() => setLegal('privacy')}
          className="min-h-9 underline-offset-2 hover:underline"
        >
          개인정보처리방침
        </button>
        <span className="h-3 w-px bg-line" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setLegal('terms')}
          className="min-h-9 underline-offset-2 hover:underline"
        >
          이용약관
        </button>
        <span className="h-3 w-px bg-line" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setLegal('about')}
          className="min-h-9 underline-offset-2 hover:underline"
        >
          앱 정보
        </button>
      </div>

      <Sheet
        open={nameOpen}
        onClose={() => setNameOpen(false)}
        title="보호자 닉네임"
        description="이름만 적으면 ‘○○ 견주님’으로 불러드려요. 비워 두어도 괜찮아요."
        footer={
          <div className="flex gap-2.5">
            <Button variant="outline" className="flex-1" onClick={() => setNameOpen(false)}>
              취소
            </Button>
            <Button className="flex-1" onClick={saveName}>
              저장
            </Button>
          </div>
        }
      >
        <label htmlFor="caregiver-input" className="sr-only">
          보호자 닉네임
        </label>
        <input
          id="caregiver-input"
          value={nameDraft}
          onChange={(event) => setNameDraft(event.target.value.slice(0, 24))}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
              event.preventDefault()
              saveName()
            }
          }}
          placeholder="예: 예은"
          autoComplete="nickname"
          maxLength={24}
          className="h-14 w-full rounded-[16px] border border-line bg-card px-4 text-[16px] text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
      </Sheet>

      <Sheet
        open={photoOpen}
        onClose={() => { if (!photoBusy) setPhotoOpen(false) }}
        title="보호자 사진 변경"
        description="원하는 사진을 선택해 주세요. 사진은 이 기기에만 저장돼요."
        footer={
          <div className="flex gap-2.5">
            <Button variant="outline" className="flex-1" disabled={photoBusy} onClick={() => setPhotoOpen(false)}>취소</Button>
            <Button className="flex-1" disabled={photoBusy} onClick={savePhoto}>저장</Button>
          </div>
        }
      >
        <div className="flex flex-col items-center gap-4">
          {photoDraft ? (
            <img src={photoDraft} alt="보호자 사진 미리보기" className="h-28 w-28 rounded-full object-cover ring-1 ring-line" />
          ) : (
            <PetAvatar pet={activePet} size="lg" decorative />
          )}
          <div className="grid w-full grid-cols-2 gap-2">
            <Button variant="outline" disabled={photoBusy} onClick={() => cameraRef.current?.click()}>
              <Camera className="h-4 w-4" aria-hidden="true" /> 사진 촬영
            </Button>
            <Button variant="outline" disabled={photoBusy} onClick={() => albumRef.current?.click()}>
              <ImagePlus className="h-4 w-4" aria-hidden="true" /> 앨범에서 선택
            </Button>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="user" aria-label="보호자 사진 촬영" className="hidden" onChange={handlePhoto} />
          <input ref={albumRef} type="file" accept="image/*" aria-label="보호자 앨범에서 사진 선택" className="hidden" onChange={handlePhoto} />
          {photoDraft ? <Button variant="ghost" size="sm" disabled={photoBusy} onClick={() => setPhotoDraft(null)}>기본 프로필 사용</Button> : null}
          {photoBusy ? <p role="status" className="text-[13px] text-muted-foreground">사진을 준비하고 있어요.</p> : null}
        </div>
      </Sheet>

      <LegalSheets which={legal} onClose={() => setLegal(null)} />
    </div>
  )
}
