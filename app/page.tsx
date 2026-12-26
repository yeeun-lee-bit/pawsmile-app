'use client'

import Link from 'next/link'
import { Camera, ChevronRight, PawPrint, Pencil } from 'lucide-react'
import { BrushingCard } from '@/components/pawsmile/BrushingCard'
import { Wordmark } from '@/components/pawsmile/Brand'
import { DogAvatar, PetAvatar } from '@/components/pawsmile/DogAvatar'
import { HomeCare } from '@/components/pawsmile/HomeCare'
import { SmileGarden } from '@/components/pawsmile/SmileGarden'
import { ageLabel, formatMonthDay, todayKey, weekdayKo } from '@/lib/pawsmile/date'
import { usePawsmile } from '@/lib/pawsmile/store'

export default function HomePage() {
  const { data, activePet, activePetId } = usePawsmile()
  const today = todayKey()
  const dateLine = `${formatMonthDay(today)} ${weekdayKo(today)}요일`
  const petName = activePet?.name.trim() || (activePet ? '우리 아이' : null)
  const greeting = petName ? `${petName}의 오늘도 함께해요.` : '오늘도 우리 아이의 하루를 함께해요.'

  const customPhoto =
    activePet?.photo?.kind === 'image'
      ? activePet.photo.dataUrl
      : !activePet && data.heroPhoto
        ? data.heroPhoto
        : null
  const character = activePet?.photo?.kind === 'character' ? activePet.photo : null

  const heroContent = (
            <div className="aspect-[3/2] w-full">
              {customPhoto ? (
                <img
                  src={customPhoto}
                  alt={`${petName ?? '우리 아이'}의 사진`}
                  className="h-full w-full object-cover object-[center_22%]"
                />
              ) : character ? (
                <div className="flex h-full w-full items-center justify-center bg-oat-soft">
                  <DogAvatar
                    color={character.color}
                    className="aspect-square h-[88%] shadow-[0_24px_50px_-24px_rgba(36,55,44,0.35)]"
                    label={`${petName ?? '우리 아이'}의 강아지 캐릭터`}
                  />
                </div>
              ) : (
                <img
                  src="/images/hero-dog.webp"
                  alt="창가 옆 러그에 앉은 베들링턴 테리어의 AI 생성 사진"
                  className="h-full w-full object-cover object-[center_18%]"
                  fetchPriority="high"
                />
              )}
            </div>
  )

  return (
    <div className="screen-enter px-5 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <header className="flex items-center justify-between gap-3 py-2">
        <Link href="/" aria-label="PAWSMILE 홈" className="pressable inline-flex min-h-11 items-center">
          <Wordmark className="text-[23px]" />
        </Link>
        <Link
          href={activePetId ? `/pets/edit?id=${encodeURIComponent(activePetId)}` : '/ourhome'}
          aria-label={activePet ? `${petName} 프로필 수정` : '우리집으로 이동'}
          className="pressable inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-2.5 shadow-[0_2px_10px_rgba(36,55,44,0.04)]"
        >
          {activePet ? (
            <PetAvatar pet={activePet} size="sm" decorative />
          ) : (
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-soft text-primary">
              <PawPrint className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0 max-w-[86px] truncate text-[13px] font-semibold text-foreground">
            {petName ?? '우리집'}
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Link>
      </header>

      <div className="stagger">
        <section className="mt-2" aria-labelledby="home-slogan">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-muted-foreground">
            <span className="font-medium text-foreground/75">{dateLine}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-oat" />
            <span className="truncate">{greeting}</span>
          </p>
          <h1
            id="home-slogan"
            className="mt-2 text-balance font-sans font-semibold text-[27px] leading-[1.38] tracking-[-0.025em] text-foreground"
          >
            매일의 양치,
            <br />
            <span className="text-primary">더 오래 함께하는 시간.</span>
          </h1>
        </section>

        <section aria-label={petName ? `${petName}의 사진` : '우리 아이의 오늘'} className="mt-4">
          {activePetId ? (
            <Link href={`/pets/edit?id=${encodeURIComponent(activePetId)}`}
              aria-label={`${petName ?? '우리 아이'} 사진과 이름 수정`}
              className="pressable relative block overflow-hidden rounded-t-[50%] rounded-b-[26px] bg-oat-soft ring-1 ring-line/60">
              {heroContent}
              <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-card px-3 py-2 text-[12px] font-semibold text-primary">
                <Camera className="h-4 w-4" aria-hidden="true" />
                사진 수정
              </span>
            </Link>
          ) : (
            <div className="relative block overflow-hidden rounded-t-[50%] rounded-b-[26px] bg-oat-soft ring-1 ring-line/60">{heroContent}</div>
          )}

          {activePet ? (
            <Link
              href={`/pets/edit?id=${encodeURIComponent(activePet.id)}`}
              aria-label={`${petName} 이름 수정`}
              className="pressable mx-auto mt-1 flex min-h-11 w-fit items-center gap-1.5 px-3 text-[13px] text-muted-foreground"
            >
              <span>
                <span className="font-semibold text-foreground">{petName}</span>
                {ageLabel(activePet.birthDate) ? ` · ${ageLabel(activePet.birthDate)}` : ''}
              </span>
              <Pencil className="h-3.5 w-3.5 text-primary/60" aria-hidden="true" />
            </Link>
          ) : null}

          {!activePet ? (
            <Link
              href="/pets/new"
              className="pressable mt-3 flex min-h-12 items-center justify-between gap-3 rounded-[18px] border border-line bg-card px-4 py-2.5 text-[13px] text-foreground shadow-[0_2px_10px_rgba(36,55,44,0.03)]"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <PawPrint className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate">
                  {data.heroPhoto
                    ? '사진 속 아이의 이름을 알려주세요'
                    : '우리 아이를 등록해 주세요'}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
            </Link>
          ) : null}
        </section>

        <BrushingCard />
        <SmileGarden />
        <HomeCare />
      </div>
    </div>
  )
}
