'use client'

import { compressImage } from '@/lib/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  Camera,
  CircleAlert,
  Images,
  Image as ImageIcon,
  Info,
  RefreshCw,
  Video,
  VideoOff,
} from 'lucide-react'
import { PhotoDetailSheet } from '@/components/capture/photo-detail-sheet'
import { PhotoCompare } from '@/components/photo-compare'
import { NoPetState } from '@/components/shell/no-pet'
import { EmptyState, PetAvatar, ScreenHeader, Segmented } from '@/components/ui/kit'
import { ANGLE_LABEL } from '@/lib/content'
import { dayLabel, monthDayLabel, monthLabel } from '@/lib/dates'
import { getActivePet, petPhotos } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import type { OralPhoto, PhotoAngle } from '@/lib/types'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

type CamStatus = 'idle' | 'requesting' | 'ready' | 'denied'
type Tab = 'camera' | 'album'

const ANGLE_OPTIONS: PhotoAngle[] = ['full', 'front', 'left', 'right']
const SAMPLE_PHOTOS = ['/images/oral-smile.png', '/images/oral-after.png', '/images/oral-mid.png']

export default function CapturePage() {
  const { state, actions } = useApp()
  const pet = getActivePet(state)

  const [guestPhoto,setGuestPhoto]=useState('')
  const nativeRef=useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<Tab>('camera')
  const [status, setStatus] = useState<CamStatus>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [angle, setAngle] = useState<PhotoAngle>('full')
  const [flash, setFlash] = useState(false)
  const [sampleIndex, setSampleIndex] = useState(0)
  const [detailId, setDetailId] = useState<string | null>(null)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('idle')
  }, [])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  if (!pet) return <main className="safe-top px-5 pb-10 pt-5"><header className="mb-4 flex items-center justify-between"><h1 className="text-[28px] font-bold tracking-tight">미소 기록</h1><Camera className="text-primary"/></header><section className="overflow-hidden rounded-[26px] bg-[#e9f0e9]"><div className="relative h-40"><img src="/images/pet-miru.png" alt="반려견" className="size-full object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-[#e9f0e9] to-transparent"/></div><div className="relative -mt-5 px-5 pb-5"><p className="text-xs font-semibold tracking-widest text-[#365c48]">SMILE CHECK</p><h2 className="mt-2 text-2xl font-bold leading-tight text-[#243e30]">오래 함께할 수 있도록,<br/>오늘의 미소를 기록해요.</h2><p className="mt-2 text-sm leading-relaxed text-[#365c48]">치석과 잇몸의 변화를 사진으로 남겨보세요.</p></div></section><section className="mt-5"><h2 className="text-lg font-bold">오늘의 구강 사진</h2><div className="relative mt-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[24px] bg-[#f0f3ef]">{guestPhoto?<img src={guestPhoto} alt="촬영 미리보기" className="size-full object-contain"/>:<div className="text-center text-[#365c48]"><Camera className="mx-auto size-10" strokeWidth={1.3}/><p className="mt-3 text-sm font-semibold">치아와 잇몸이 보이도록</p><p className="mt-1 text-xs">밝은 곳에서 입술을 살짝 올려주세요.</p></div>}</div><label className="mt-3 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#365c48] font-bold text-white"><Camera size={20}/>사진 촬영하기<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={e=>{const f=e.target.files?.[0];if(f)compressImage(f).then(setGuestPhoto).catch(()=>toast.error("사진을 불러오지 못했어요"))}}/></label><label className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-2xl border text-sm font-semibold"><ImageIcon size={18}/>앨범에서 선택<input type="file" accept="image/*" className="sr-only" onChange={e=>{const f=e.target.files?.[0];if(f)compressImage(f).then(setGuestPhoto).catch(()=>toast.error("사진을 불러오지 못했어요"))}}/></label><p className="mt-2 text-xs text-muted-foreground">등록 전에는 사진이 저장되지 않습니다.</p></section><section className="mt-6"><h2 className="text-lg font-bold">우리 아이 입속, 무엇을 볼까요?</h2><div className="mt-3 divide-y rounded-2xl border px-4">{[['치석','치아 표면에 노란색이나 갈색 침착물이 보이나요?'],['잇몸','붉어짐, 붓기 또는 출혈이 있나요?'],['입 냄새','평소보다 냄새가 심해졌나요?']].map(([title,desc])=><details key={title} className="py-4"><summary className="cursor-pointer font-semibold">{title}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p></details>)}</div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">사진만으로 질환을 진단할 수 없어요. 통증이나 출혈이 있다면 동물병원에 상담하세요.</p></section><Link href="/onboarding" className="mt-6 block rounded-xl border p-4 text-center text-sm font-bold text-primary">우리 아이 등록하고 변화 기록하기</Link></main>

  const photos = petPhotos(state, pet.id)
  const latest = photos[0]
  const oldest = photos[photos.length - 1]
  const detailPhoto = detailId ? (photos.find((p) => p.id === detailId) ?? null) : null

  const groups: { key: string; items: OralPhoto[] }[] = []
  for (const photo of photos) {
    const key = photo.date.slice(0, 7)
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.items.push(photo)
    else groups.push({ key, items: [photo] })
  }

  const startCamera = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus('denied')
      setErrorMsg(tr("이 브라우저에서는 카메라를 사용할 수 없어요. 샘플 사진으로 기록해 보세요."))
      return
    }
    setStatus('requesting')
    setErrorMsg('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => undefined)
      }
      setStatus('ready')
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      setStatus('denied')
      const name = error instanceof DOMException ? error.name : ''
      setErrorMsg(
        name === 'NotAllowedError'
          ? tr("카메라 권한이 거부됐어요. 주소창의 카메라 아이콘에서 권한을 허용한 뒤 다시 시도해 주세요.")
          : name === 'NotFoundError'
            ? tr("사용할 수 있는 카메라를 찾지 못했어요. 샘플 사진으로 기록해 보세요.")
            : tr("카메라를 시작하지 못했어요. 다른 앱에서 사용 중인지 확인해 주세요."),
      )
    }
  }

  const savePhoto = (src: string) => {
    actions.addPhoto({ petId: pet.id, angle, src })
    setFlash(true)
    window.setTimeout(() => setFlash(false), 450)
    toast.success(tr("구강 사진을 저장했어요"), {
      description: tr("{0} · {1} · 앨범에서 확인할 수 있어요", [pet.name, ANGLE_LABEL[angle]]),
    })
  }

  const onAlbum = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    compressImage(file)
      .then(savePhoto)
      .catch(() => toast.error(tr("사진을 불러오지 못했어요")))
  }

  const takeSample = () => {
    const src = SAMPLE_PHOTOS[sampleIndex % SAMPLE_PHOTOS.length]
    setSampleIndex((index) => index + 1)
    savePhoto(src)
  }

  const capture = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth || !video.videoHeight) {
      toast.error(tr("카메라 화면을 아직 불러오지 못했어요"), { description: tr("잠시 후 다시 시도해 주세요.") })
      return
    }
    const maxSide = 1280
    const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      toast.error(tr("사진을 저장하지 못했어요"), { description: tr("다른 브라우저에서 다시 시도해 주세요.") })
      return
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    savePhoto(canvas.toDataURL('image/jpeg', 0.86))
  }

  const switchTab = (next: Tab) => {
    if (next === 'album') stopCamera()
    setTab(next)
  }

  const onShutter = () => {
    if (status === 'ready') capture()
    else if (status === 'idle') void startCamera()
    else if (status === 'denied') nativeRef.current?.click()
  }

  const shutterLabel =
    status === 'ready'
      ? tr("사진 촬영")
      : status === 'requesting'
        ? tr("카메라 준비 중")
        : status === 'denied'
          ? tr("기기 카메라로 촬영")
          : tr("카메라 켜기")

  return (
    <div className="anim-rise pb-8"><div className="px-5 pt-4"><section className="overflow-hidden rounded-[26px] bg-[#e9f0e9]"><div className="relative h-40"><img src="/images/pet-miru.png" alt="반려견" className="size-full object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-[#e9f0e9] to-transparent"/></div><div className="relative -mt-5 px-5 pb-5"><p className="text-xs font-semibold tracking-widest text-[#365c48]">SMILE CHECK</p><h2 className="mt-2 text-2xl font-bold leading-tight text-[#243e30]">오래 함께할 수 있도록,<br/>오늘의 미소를 기록해요.</h2><p className="mt-2 text-sm leading-relaxed text-[#365c48]">치석과 잇몸의 변화를 사진으로 남겨보세요.</p></div></section></div><input ref={nativeRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={onAlbum}/><button type="button" onClick={()=>nativeRef.current?.click()} className="mx-5 mt-3 rounded-xl border px-4 py-3 text-sm font-semibold">기기 카메라로 직접 촬영</button>
      
      <ScreenHeader
        title={tr("구강 사진")}
        eyebrow="ORAL CAMERA"
        right={
          <Link
            href="/my/pets"
            aria-label={tr("반려견 변경")}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-[12.5px] font-semibold text-foreground transition hover:bg-muted"
          >
            
            <PetAvatar pet={pet} size="xs" className="ring-0" />
            {pet.name}
          </Link>
        }
      />

      <div className="px-5">
        
        <Segmented<Tab>
          ariaLabel={tr("촬영 또는 앨범 보기")}
          value={tab}
          onChange={switchTab}
          options={[
            { value: 'camera', label: tr("촬영"), icon: Camera },
            { value: 'album', label: tr("앨범{0}", [photos.length ? ` ${photos.length}` : '']), icon: Images },
          ]}
        />

        {tab === 'camera' && (
          <div className="mt-4">
            
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-forest text-cream">
              
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                aria-label={tr("구강 촬영 카메라 화면")}
                className={cn(
                  'absolute inset-0 size-full object-cover',
                  status === 'ready' ? 'opacity-100' : 'opacity-0',
                )}
              />

              {status !== 'ready' && (
                <div className="absolute inset-0">
                  
                  <span className="absolute left-5 top-5 size-7 rounded-tl-xl border-l-2 border-t-2 border-cream/35" aria-hidden="true" />
                  <span className="absolute right-5 top-5 size-7 rounded-tr-xl border-r-2 border-t-2 border-cream/35" aria-hidden="true" />
                  <span className="absolute bottom-5 left-5 size-7 rounded-bl-xl border-b-2 border-l-2 border-cream/35" aria-hidden="true" />
                  <span className="absolute bottom-5 right-5 size-7 rounded-br-xl border-b-2 border-r-2 border-cream/35" aria-hidden="true" />

                  <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                    
                    {status === 'idle' && (
                      <>
                        
                        <span className="grid size-14 place-items-center rounded-2xl bg-cream/10 ring-1 ring-cream/15">
                          
                          <Camera className="size-6" aria-hidden="true" />
                        </span>
                        <p className="mt-4 text-[10.5px] font-semibold tracking-[0.22em] text-sage-300">
                          
                          ORAL CAMERA
                        </p>
                        <p className="mt-1.5 text-[18px] font-bold leading-snug tracking-tight text-balance">{tr("{0}의 구강을 사진으로 남겨보세요", [pet.name])}</p>
                        <p className="mt-2 text-[12px] leading-relaxed text-cream/65">
                          {tr("잇몸과 어금니가 잘 보이도록 입을 살짝 열어주세요.")}</p>
                        <button
                          type="button"
                          onClick={() => void startCamera()}
                          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-cream px-5 text-[13.5px] font-bold text-forest transition hover:bg-white active:scale-[0.98]"
                        >
                          
                          <Video className="size-4" aria-hidden="true" />{tr("카메라 켜기")}</button>
                      </>
                    )}

                    {status === 'requesting' && (
                      <>
                        
                        <RefreshCw className="size-7 animate-spin text-cream/80" aria-hidden="true" />
                        <p className="mt-4 text-[15px] font-bold">{tr("카메라를 준비하고 있어요")}</p>
                        <p className="mt-1.5 text-[12px] text-cream/65">
                          {tr("권한 요청 창이 뜨면 허용을 선택해 주세요.")}</p>
                      </>
                    )}

                    {status === 'denied' && (
                      <>
                        
                        <span className="grid size-12 place-items-center rounded-2xl bg-clay/30 ring-1 ring-cream/10">
                          
                          <CircleAlert className="size-5" aria-hidden="true" />
                        </span>
                        <p className="mt-3.5 text-[15.5px] font-bold">{tr("카메라를 사용할 수 없어요")}</p>
                        <p
                          role="alert"
                          className="mt-1.5 max-w-[15rem] text-[12px] leading-relaxed text-cream/70"
                        >
                          
                          {errorMsg}
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                          
                          <button
                            type="button"
                            onClick={() => void startCamera()}
                            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-cream/30 px-4 text-[12.5px] font-semibold text-cream transition hover:bg-cream/10"
                          >
                            
                            <RefreshCw className="size-3.5" aria-hidden="true" />{tr("다시 시도")}</button>
                          <label className="cursor-pointer inline-flex h-10 items-center gap-1.5 rounded-full bg-cream px-4 text-[12.5px] font-bold text-forest focus-within:ring-2">

<ImageIcon className="size-3.5" aria-hidden="true" />{tr("앨범에서 선택")}<input type="file" accept="image/*" className="sr-only" onChange={onAlbum} />
</label>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {status === 'ready' && (
                <>
                  
                  <span className="absolute left-4 top-4 rounded-full bg-forest/60 px-3 py-1.5 text-[11.5px] font-semibold text-cream ring-1 ring-cream/15 backdrop-blur-sm">
                    
                    {ANGLE_LABEL[angle]}
                  </span>
                  <span className="absolute right-4 top-4 rounded-full bg-cream/90 px-3 py-1.5 text-[11.5px] font-semibold text-forest backdrop-blur-sm">
                    
                    {pet.name}
                  </span>
                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
                    
                    <span className="rounded-full bg-forest/55 px-3 py-1.5 text-[11px] text-cream/85 backdrop-blur-sm">
                      {tr("입을 살짝 열고 잠시 기다려 주세요")}</span>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="inline-flex items-center gap-1 rounded-full bg-forest/70 px-3 py-1.5 text-[11px] font-semibold text-cream ring-1 ring-cream/15 backdrop-blur-sm"
                    >
                      
                      <VideoOff className="size-3.5" aria-hidden="true" />{tr("끄기")}</button>
                  </div>
                </>
              )}

              {flash && (
                <div className="anim-flash pointer-events-none absolute inset-0 z-10 bg-cream" aria-hidden="true" />
              )}
            </div>

            <div
              className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5"
              role="group"
              aria-label={tr("촬영 각도 선택")}
            >
              
              {ANGLE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAngle(option)}
                  aria-pressed={angle === option}
                  className={cn(
                    'shrink-0 rounded-full border px-3.5 py-2 text-[12.5px] font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                    angle === option
                      ? 'border-forest bg-forest text-cream'
                      : 'border-border bg-card text-muted-foreground hover:border-sage-300 hover:text-foreground',
                  )}
                >
                  
                  {ANGLE_LABEL[option]}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between px-3">
              
              <label className="cursor-pointer flex flex-col items-center gap-1.5 rounded-2xl text-muted-foreground focus-within:ring-2">

<span className="grid size-12 place-items-center rounded-full border border-border bg-card"><ImageIcon className="size-5" aria-hidden="true" /></span>
<span className="text-[11px] font-medium">{tr("앨범")}</span>
<input type="file" accept="image/*" className="sr-only" onChange={onAlbum} />
</label>

              <button
                type="button"
                onClick={onShutter}
                disabled={status === 'requesting'}
                aria-label={shutterLabel}
                className="grid size-[78px] place-items-center rounded-full border-[3px] border-forest/15 bg-card transition active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
              >
                
                <span
                  className={cn(
                    'grid size-[60px] place-items-center rounded-full text-cream transition-colors',
                    status === 'ready' ? 'bg-forest' : 'bg-primary',
                  )}
                >
                  
                  {status === 'requesting' ? (
                    <RefreshCw className="size-6 animate-spin" aria-hidden="true" />
                  ) : status === 'ready' ? (
                    <Camera className="size-6" aria-hidden="true" />
                  ) : (
                    <Video className="size-6" aria-hidden="true" />
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('album')}
                className="flex flex-col items-center gap-1.5 rounded-2xl text-muted-foreground outline-none transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                
                <span className="grid size-12 place-items-center rounded-full border border-border bg-card">
                  
                  <Images className="size-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium">{tr("앨범")}</span>
              </button>
            </div>

            <div className="mt-4 rounded-[1.5rem] bg-secondary/70 p-4">
              
              <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-secondary-foreground">
                
                <Info className="size-4 text-primary" aria-hidden="true" />{tr("잘 찍는 팁")}</p>
              <ul className="mt-2.5 space-y-2">
                
                {[
                  tr("밝은 곳에서 아이의 얼굴을 정면으로 바라보게 해요"),
                  tr("입술을 살짝 올려 어금니와 잇몸 경계가 보이게 해요"),
                  tr("같은 각도로 월 1회 찍으면 변화가 더 잘 보여요"),
                ].map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-[12px] leading-relaxed text-secondary-foreground"
                  >
                    
                    <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-sage-500" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'album' && (
          <div className="mt-4">
            
            {photos.length === 0 ? (
              <EmptyState
                icon={Camera}
                title={tr("아직 찍은 사진이 없어요")}
                description={tr("{0}의 잇몸과 치석 상태를 사진으로 남겨보세요. 같은 각도로 모으면 변화가 한눈에 보여요.", [pet.name])}
                action={
                  <button
                    type="button"
                    onClick={() => switchTab('camera')}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[13.5px] font-semibold text-primary-foreground transition hover:bg-sage-700"
                  >
                    {tr("첫 구강 사진 찍기")}</button>
                }
              />
            ) : (
              <>
                
                {photos.length >= 2 && latest && oldest && (
                  <div className="rounded-[1.7rem] border border-border/80 bg-card p-3">
                    
                    <PhotoCompare
                      before={{
                        src: oldest.src,
                        label: monthDayLabel(oldest.date),
                        alt: tr("{0} 구강 사진", [dayLabel(oldest.date)]),
                      }}
                      after={{
                        src: latest.src,
                        label: monthDayLabel(latest.date),
                        alt: tr("{0} 구강 사진", [dayLabel(latest.date)]),
                      }}
                      ratio="aspect-[16/10]"
                    />
                    <p className="px-2 pt-3 text-[12.5px] font-semibold">
                      {tr("첫 사진과 최근 사진을 비교해 보세요")}</p>
                    <p className="px-2 pb-1 pt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                      {tr("사진 속 하얀 선을 좌우로 움직여 두 시점을 비교할 수 있어요.")}</p>
                  </div>
                )}

                {groups.map((group) => {
                  const year = Number(group.key.slice(0, 4))
                  const month = Number(group.key.slice(5, 7)) - 1
                  return (
                    <section key={group.key} className="mt-5" aria-label={tr("{0} 구강 사진", [monthLabel(year, month)])}>
                      
                      <div className="mb-2 flex items-center justify-between">
                        
                        <h2 className="text-[13.5px] font-bold tracking-tight">
                          
                          {monthLabel(year, month)}
                        </h2>
                        <span className="text-[11.5px] text-muted-foreground tabular-nums">{tr("{0}장", [group.items.length])}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        
                        {group.items.map((photo) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => setDetailId(photo.id)}
                            aria-label={tr("{0} {1} 사진 크게 보기", [dayLabel(photo.date), ANGLE_LABEL[photo.angle]])}
                            className="group relative aspect-square overflow-hidden rounded-[1.1rem] bg-muted outline-none ring-primary/40 transition focus-visible:ring-2"
                          >
                            
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.src}
                              alt=""
                              className="size-full object-cover transition duration-300 group-active:scale-105"
                            />
                            <span className="absolute bottom-1.5 left-1.5 rounded-full bg-forest/70 px-2 py-0.5 text-[9.5px] font-medium text-cream backdrop-blur-sm">
                              
                              {ANGLE_LABEL[photo.angle]}
                            </span>
                            {typeof photo.score === 'number' && (
                              <span className="absolute right-1.5 top-1.5 rounded-full bg-cream/90 px-1.5 py-0.5 text-[9.5px] font-bold text-forest tabular-nums">
                                
                                {photo.score}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </section>
                  )
                })}
              </>
            )}
          </div>
        )}
      </div>

      <div className="px-5"><section className="mt-6"><h2 className="text-lg font-bold">우리 아이 입속, 무엇을 볼까요?</h2><div className="mt-3 divide-y rounded-2xl border px-4">{[['치석','치아 표면에 노란색이나 갈색 침착물이 보이나요?'],['잇몸','붉어짐, 붓기 또는 출혈이 있나요?'],['입 냄새','평소보다 냄새가 심해졌나요?']].map(([title,desc])=><details key={title} className="py-4"><summary className="cursor-pointer font-semibold">{title}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p></details>)}</div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">사진만으로 질환을 진단할 수 없어요. 통증이나 출혈이 있다면 동물병원에 상담하세요.</p></section></div>{detailPhoto && (
        <PhotoDetailSheet
          key={detailPhoto.id}
          photo={detailPhoto}
          open={Boolean(detailPhoto)}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  )
}
