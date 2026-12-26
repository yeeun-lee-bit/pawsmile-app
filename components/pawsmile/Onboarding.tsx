'use client'

import { Camera, ChevronRight, ImagePlus, ShieldCheck } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState, type ChangeEvent } from 'react'
import { compressImageFile } from '@/lib/pawsmile/image'
import { playSignature } from '@/lib/pawsmile/sound'
import { usePawsmile } from '@/lib/pawsmile/store'
import { Wordmark, BrandMark } from './Brand'
import { Button } from './Button'
import { Sheet } from './Sheet'

export function Onboarding() {
  const { data, completeOnboarding, notify } = usePawsmile()
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)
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
      setSheetOpen(false)
      completeOnboarding(dataUrl)
      router.push('/pets/new') // 찍은 사진이 등록 화면의 기본 사진이 된다
    } catch {
      notify('사진을 불러오지 못했어요. 다른 사진을 선택해 주세요.')
    } finally {
      setBusy(false)
      input.value = ''
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-background px-6 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-[max(env(safe-area-inset-top),0.9rem)]">
      <header className="flex items-center justify-between">
        <Wordmark className="text-[23px]" />
        <button
          type="button"
          onClick={() => completeOnboarding(null)}
          className="pressable -mr-3 flex min-h-11 items-center rounded-full px-3 text-[14px] font-medium text-muted-foreground hover:text-foreground"
        >
          건너뛰기
        </button>
      </header>

      <div className="stagger flex flex-1 flex-col justify-center pt-5">
        <div className="relative mx-auto w-[76%] max-w-[300px]">
          <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[32px] bg-oat-soft ring-1 ring-line/70">
            <img
              src="/images/welcome-dog.webp"
              alt="수건과 칫솔이 놓인 욕실의 골든 리트리버 AI 생성 사진"
              className="h-full w-full object-cover"
              fetchPriority="high"
            />
          </div>
          <div className="absolute -bottom-3 -right-3 flex items-center gap-2 rounded-full border border-line bg-card px-3 py-2 shadow-[0_14px_32px_rgba(36,55,44,0.12)]">
            <BrandMark className="h-7 w-7 rounded-[10px]" />
            <span className="pr-1 text-[12px] font-bold tracking-[-0.02em] text-foreground">PAWSMILE</span>
          </div>
        </div>

        <div className="mt-9">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary/90">
            Small habits, healthy smiles
          </p>
          <h1 className="mt-3 text-balance font-sans font-semibold text-[29px] leading-[1.42] tracking-[-0.025em] text-foreground">
            우리 아이의 미소를,
            <br />
            오늘부터 기록해요.
          </h1>
          <p className="mt-3.5 text-pretty text-[15px] leading-[1.65] text-muted-foreground">
            사진 한 장이면 충분해요. 나머지 정보는 나중에 천천히 채워도 괜찮아요.
          </p>
        </div>
      </div>

      <div className="stagger mt-7 space-y-3">
        <Button size="lg" className="w-full" onClick={() => {
            if (data.settings.soundEnabled) void playSignature()
            setSheetOpen(true)
          }}>
          <Camera className="h-[19px] w-[19px]" aria-hidden="true" />
          우리 아이 사진으로 시작하기
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-[13px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          사진은 이 기기에만 저장돼요.
        </p>
      </div>

      <Sheet
        open={sheetOpen}
        onClose={() => {
          if (!busy) setSheetOpen(false)
        }}
        title="사진 가져오기"
        description="지금 찍거나, 앨범에서 우리 아이 사진을 골라 주세요."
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
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-foreground">사진 촬영</span>
              <span className="mt-0.5 block text-[13px] text-muted-foreground">카메라로 바로 찍어요</span>
            </span>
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
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-foreground">앨범에서 선택</span>
              <span className="mt-0.5 block text-[13px] text-muted-foreground">가지고 있는 사진을 골라요</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
          </button>
        </div>

        {busy ? (
          <div role="status" className="mt-4 flex items-center justify-center gap-2 text-[14px] text-muted-foreground">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            사진을 준비하고 있어요
          </div>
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
    </div>
  )
}
