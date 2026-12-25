'use client'

import Link from 'next/link'
import {
  Camera,
  ChevronRight,
  Download,
  Image as ImageIcon,
  ImagePlus,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Button, buttonClass } from '@/components/pawsmile/Button'
import { PetChip } from '@/components/pawsmile/PetChip'
import { ConfirmSheet, Sheet } from '@/components/pawsmile/Sheet'
import {
  addDays,
  formatDateWithWeekday,
  formatMonthDay,
  formatTimeLabel,
  nowTimeKey,
  todayKey,
  weekdayKo,
} from '@/lib/pawsmile/date'
import { getCategory, getArticleBySlug } from '@/lib/pawsmile/articles'
import { compressImageFile } from '@/lib/pawsmile/image'
import { isNativeApp, saveNativeFile } from '@/lib/pawsmile/native'
import { SMILE_ANGLE_LABELS } from '@/lib/pawsmile/labels'
import { checkPhotoQuality } from '@/lib/pawsmile/photoQuality'
import { getSortedSmilePhotos } from '@/lib/pawsmile/selectors'
import { playStepDone } from '@/lib/pawsmile/sound'
import { usePawsmile } from '@/lib/pawsmile/store'
import type { SmileAngle, SmilePhoto } from '@/lib/pawsmile/types'
import { cn } from '@/lib/utils'
import { ShootingGuide } from './MouthGuide'
import { PhotoCompare, anglesToCompare } from './PhotoCompare'
import { PhotoDraftSheet, type DraftObservation, type PhotoDraft } from './PhotoDraftSheet'

const ANGLE_ORDER: SmileAngle[] = ['front', 'left', 'right', 'gum']

const OBSERVATION_SLUGS = [
  'why-tartar-forms',
  'why-bad-breath',
  'healthy-vs-concerning-gums',
  'signs-you-need-a-vet',
]

function SectionHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div>
      <h2 className="font-serif text-[21px] leading-[1.35] tracking-[-0.03em] text-foreground">
        {title}
      </h2>
      {sub ? <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{sub}</p> : null}
    </div>
  )
}

export function CheckClient() {
  const { data, activePet, activePetId, addSmilePhoto, addRecord, deleteSmilePhoto, notify } = usePawsmile()
  const today = useMemo(() => todayKey(), [])
  const petLabel = activePet?.name.trim() || '우리 아이'

  const [selectedAngle, setSelectedAngle] = useState<SmileAngle>('front')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState<PhotoDraft | null>(null)
  const [detailPhoto, setDetailPhoto] = useState<SmilePhoto | null>(null)
  const [pendingDeletePhoto, setPendingDeletePhoto] = useState<SmilePhoto | null>(null)

  const cameraRef = useRef<HTMLInputElement>(null)
  const albumRef = useRef<HTMLInputElement>(null)

  const photosDesc = useMemo(
    () => [...getSortedSmilePhotos(data, activePetId)].reverse(),
    [data, activePetId],
  )
  const latest = photosDesc[0] ?? null
  const canCompare = anglesToCompare(photosDesc).length > 0

  const groups = useMemo(() => {
    const map = new Map<string, SmilePhoto[]>()
    for (const photo of photosDesc) {
      const existing = map.get(photo.date) ?? []
      existing.push(photo)
      map.set(photo.date, existing)
    }
    return Array.from(map, ([date, items]) => ({ date, items }))
  }, [photosDesc])

  const observationArticles = OBSERVATION_SLUGS.map((slug) => getArticleBySlug(slug)).filter(
    (article): article is NonNullable<typeof article> => Boolean(article),
  )

  const handleFile = async (event: ChangeEvent<HTMLInputElement>, source: PhotoDraft['source']) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const dataUrl = await compressImageFile(file, { maxSize: 1200, quality: 0.8 })
      const issues = await checkPhotoQuality(dataUrl)
      setDraft({ dataUrl, angle: draft?.angle ?? selectedAngle, source, issues })
    } catch {
      notify('사진을 불러오지 못했어요. 앨범에서 다른 사진을 선택해 주세요.')
    } finally {
      setBusy(false)
      input.value = ''
    }
  }

  const saveDraft = (note: string, observations: DraftObservation[]) => {
    if (!draft) return
    const label = SMILE_ANGLE_LABELS[draft.angle]
    addSmilePhoto({ dataUrl: draft.dataUrl, angle: draft.angle, note })
    for (const { type, value } of observations) {
      addRecord({
        date: todayKey(),
        time: nowTimeKey(),
        type,
        value,
        detail: `${label} 사진을 찍으며 관찰했어요.`,
      })
    }
    setDraft(null)
    notify(
      observations.some((item) => item.tone === 'concern')
        ? '기록했어요. 걱정되는 변화가 이어지면 수의사와 상담해 주세요.'
        : `${petLabel}의 ${label} 미소를 기록했어요.`,
    )
    if (data.settings.soundEnabled) playStepDone()
  }

  const handleSavePhoto = async (photo: SmilePhoto) => {
    const stamp = `${photo.date}-${photo.time.replace(':', '')}-${photo.id.slice(-4)}`
    const base64 = photo.dataUrl.slice(photo.dataUrl.indexOf(',') + 1)
    const result = await saveNativeFile(`pawsmile-${stamp}-${photo.angle}.jpg`, base64, 'base64')
    if (result === 'saved') notify('내 파일의 Documents > PAWSMILE 폴더에 사진을 저장했어요.')
    if (result === 'shared') notify('사진을 선택한 앱으로 보냈어요.')
    if (result === 'failed') notify('사진을 저장하지 못했어요. 저장 공간을 확인해 주세요.')
  }

  const latestCaption = latest
    ? latest.date === today
      ? `오늘의 미소 · ${SMILE_ANGLE_LABELS[latest.angle]}`
      : `최근 미소 · ${formatMonthDay(latest.date)} ${SMILE_ANGLE_LABELS[latest.angle]}`
    : '오늘의 미소'

  return (
    <div className="screen-enter px-5 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <header className="flex items-end justify-between gap-3 py-2">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/75">Smile Check</p>
          <h1 className="mt-1 font-serif text-[28px] leading-[1.25] tracking-[-0.035em] text-foreground">
            오늘의 미소
          </h1>
        </div>
        <PetChip className="mb-1.5" />
      </header>
      <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
        같은 각도로 남기면, 작은 변화가 보여요.
      </p>

      <figure className="mt-4 overflow-hidden rounded-[28px] border border-line bg-card shadow-[0_1px_2px_rgba(36,55,44,0.03),0_20px_44px_-32px_rgba(36,55,44,0.3)]">
        <div className="aspect-[4/3] w-full overflow-hidden bg-oat-soft">
          {latest ? (
            <img
              src={latest.dataUrl}
              alt={`${formatMonthDay(latest.date)} ${SMILE_ANGLE_LABELS[latest.angle]} 미소 사진`}
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src="/images/smile-dog.webp"
              alt="밝은 자연광 아래에서 카메라를 바라보며 편안하게 웃는 크림색 강아지"
              className="h-full w-full object-cover"
              fetchPriority="high"
            />
          )}
        </div>
        <figcaption className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-foreground">{latestCaption}</p>
            <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
              {latest
                ? '사진은 이 기기에만 저장돼요.'
                : '첫 미소를 남겨보세요. 사진은 이 기기에만 저장돼요.'}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-sage-soft px-3 py-1.5 text-[12px] font-semibold text-primary">
            {photosDesc.length}장
          </span>
        </figcaption>
      </figure>

      <div className="mt-5">
        <p id="angle-label" className="text-[13px] font-semibold text-foreground">
          촬영 부위
        </p>
        <div
          role="group"
          aria-labelledby="angle-label"
          className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-0.5"
        >
          {ANGLE_ORDER.map((angle) => {
            const selected = selectedAngle === angle
            return (
              <button
                key={angle}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedAngle(angle)}
                className={cn(
                  'pressable min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold transition-colors',
                  selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-line bg-card text-muted-foreground hover:bg-muted',
                )}
              >
                {SMILE_ANGLE_LABELS[angle]}
              </button>
            )
          })}
        </div>

        <div className="mt-3 flex gap-2.5">
          <Button
            size="lg"
            className="flex-1"
            disabled={busy}
            onClick={() => cameraRef.current?.click()}
          >
            <Camera className="h-[19px] w-[19px]" aria-hidden="true" />
            {SMILE_ANGLE_LABELS[selectedAngle]} 촬영하기
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="shrink-0 px-4"
            disabled={busy}
            onClick={() => albumRef.current?.click()}
          >
            <ImagePlus className="h-[19px] w-[19px]" aria-hidden="true" />
            앨범
          </Button>
        </div>
        {busy ? (
          <p
            role="status"
            className="mt-3 flex items-center justify-center gap-2 text-[13px] text-muted-foreground"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            사진을 준비하고 있어요
          </p>
        ) : (
          <p className="mt-2.5 px-1 text-[12px] leading-relaxed text-muted-foreground">
            카메라가 열리지 않거나 권한이 없다면 앨범에서 선택할 수 있어요.
          </p>
        )}
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-label={`${SMILE_ANGLE_LABELS[selectedAngle]} 촬영`}
        onChange={(event) => void handleFile(event, 'camera')}
      />
      <input
        ref={albumRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-label="앨범에서 미소 사진 선택"
        onChange={(event) => void handleFile(event, 'album')}
      />

      <section className="mt-8" aria-labelledby="guide-heading">
        <h2
          id="guide-heading"
          className="font-serif text-[21px] leading-[1.35] tracking-[-0.03em] text-foreground"
        >
          촬영 가이드
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          아이가 편안할 때, 2~3초 안에 짧게 찍어 주세요.
        </p>
        <div className="mt-3">
          <ShootingGuide />
        </div>
        <div className="mt-3 flex items-start gap-2.5 rounded-[20px] bg-oat-soft px-4 py-3.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-pretty text-[12px] leading-relaxed text-foreground/85">
            아이가 불편해하거나 통증을 보이면 억지로 촬영하지 마세요. 잠시 멈추고 편안해질 때 다시
            시도해 주세요.
          </p>
        </div>
        <p className="mt-2.5 px-1 text-[12px] leading-relaxed text-muted-foreground">
          사진은 구강 변화를 관찰하기 위한 기록이에요. 사진만으로 질환을 진단하지 않아요.
        </p>
      </section>

      <section className="mt-8" aria-labelledby="compare-heading">
        <h2
          id="compare-heading"
          className="font-serif text-[21px] leading-[1.35] tracking-[-0.03em] text-foreground"
        >
          이전과 지금
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          {canCompare
            ? '같은 부위의 사진끼리 슬라이더로 비교해 보세요.'
            : '같은 부위 사진이 두 장 이상 모이면 나란히 볼 수 있어요.'}
        </p>
        <div className="mt-3 rounded-[24px] border border-line bg-card p-4">
          {canCompare ? (
            <PhotoCompare photos={photosDesc} />
          ) : (
            <div className="flex items-center gap-3 rounded-[18px] bg-background/80 px-4 py-4 ring-1 ring-line/70">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-primary">
                <ImageIcon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-foreground">
                  아직 비교할 사진이 부족해요
                </p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                  {photosDesc.length >= 1
                    ? '같은 부위를 한 장 더 찍으면 이전 사진과 나란히 볼 수 있어요.'
                    : '오늘의 미소를 남기면 여기에 모여요.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="timeline-heading">
        <h2
          id="timeline-heading"
          className="font-serif text-[21px] leading-[1.35] tracking-[-0.03em] text-foreground"
        >
          촬영 타임라인
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          날짜별로 남긴 미소를 모아봐요.
        </p>

        {groups.length === 0 ? (
          <div className="mt-3 rounded-[24px] border border-dashed border-line bg-card/65 px-5 py-7 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-primary">
              <Camera className="h-[20px] w-[20px]" aria-hidden="true" />
            </span>
            <p className="mt-3 text-[15px] font-semibold text-foreground">
              아직 촬영한 사진이 없어요
            </p>
            <p className="mx-auto mt-1.5 max-w-[264px] text-pretty text-[13px] leading-relaxed text-muted-foreground">
              오늘의 미소를 남기면 날짜별로 이곳에 차곡차곡 모여요.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {groups.map((group) => (
              <div key={group.date}>
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <p className="text-[13px] font-semibold text-foreground">
                    {group.date === today
                      ? '오늘'
                      : group.date === addDays(today, -1)
                        ? '어제'
                        : formatMonthDay(group.date)}
                    <span className="ml-1.5 font-normal text-muted-foreground">
                      {weekdayKo(group.date)}요일
                    </span>
                  </p>
                  <span className="text-[12px] text-muted-foreground">{group.items.length}장</span>
                </div>
                <div className="no-scrollbar -mx-5 mt-2 flex gap-3 overflow-x-auto px-5 pb-1">
                  {group.items.map((photo) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setDetailPhoto(photo)}
                      aria-label={`${formatDateWithWeekday(photo.date)} ${SMILE_ANGLE_LABELS[photo.angle]} 사진 크게 보기`}
                      className="pressable w-[112px] shrink-0 text-left"
                    >
                      <span className="block aspect-square overflow-hidden rounded-[18px] bg-muted">
                        <img
                          src={photo.dataUrl}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </span>
                      <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
                        <span className="text-[12px] font-semibold text-foreground">
                          {SMILE_ANGLE_LABELS[photo.angle]}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {formatTimeLabel(photo.time)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8" aria-labelledby="observation-heading">
        <SectionHeading
          title="알아두면 좋은 관찰"
          sub="사진과 함께 기억해 두면 좋은 이야기"
        />
        <div className="mt-3 space-y-2.5">
          {observationArticles.map((article) => {
            const category = getCategory(article.category)
            return (
              <Link
                key={article.slug}
                href={`/health/${article.slug}`}
                className="pressable flex items-center gap-3 rounded-[20px] border border-line bg-card p-3"
              >
                <img
                  src={article.image}
                  alt=""
                  className="h-[64px] w-[64px] shrink-0 rounded-[15px] object-cover"
                  loading="lazy"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold text-primary/75">
                    {category.label} · {article.readMinutes}분
                  </span>
                  <span className="mt-1 block text-pretty text-[14px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
                    {article.title}
                  </span>
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              </Link>
            )
          })}
        </div>
      </section>

      {draft ? (
        <PhotoDraftSheet
          draft={draft}
          busy={busy}
          onRetake={() => (draft.source === 'camera' ? cameraRef : albumRef).current?.click()}
          onCancel={() => setDraft(null)}
          onSave={saveDraft}
        />
      ) : null}

      <Sheet
        open={Boolean(detailPhoto)}
        onClose={() => setDetailPhoto(null)}
        title={detailPhoto ? `${SMILE_ANGLE_LABELS[detailPhoto.angle]} 미소 사진` : '미소 사진'}
      >
        {detailPhoto ? (
          <div>
            <img
              src={detailPhoto.dataUrl}
              alt={`${formatMonthDay(detailPhoto.date)} ${SMILE_ANGLE_LABELS[detailPhoto.angle]} 미소 사진`}
              className="aspect-[4/3] w-full rounded-[20px] object-cover"
            />
            <div className="mt-3.5 flex items-center justify-between gap-2 text-[13px]">
              <span className="font-semibold text-foreground">
                {formatDateWithWeekday(detailPhoto.date)}
              </span>
              <span className="text-muted-foreground">{formatTimeLabel(detailPhoto.time)}</span>
            </div>
            {detailPhoto.note ? (
              <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-foreground">{detailPhoto.note}</p>
            ) : null}
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              이 사진은 이 기기에만 저장된 관찰 기록이에요.
            </p>
            <a
              href={detailPhoto.dataUrl}
              download={`pawsmile-${detailPhoto.date}-${detailPhoto.angle}.jpg`}
              onClick={(event) => {
                if (!isNativeApp()) return
                event.preventDefault()
                void handleSavePhoto(detailPhoto)
              }}
              className={buttonClass({ variant: 'secondary', size: 'md', className: 'mt-5 w-full' })}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              사진 저장하기
            </a>
            <Button
              variant="outline"
              className="mt-2.5 w-full border-clay/30 text-clay"
              onClick={() => {
                setPendingDeletePhoto(detailPhoto)
                setDetailPhoto(null)
              }}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              이 사진 삭제
            </Button>
          </div>
        ) : null}
      </Sheet>

      <ConfirmSheet
        open={Boolean(pendingDeletePhoto)}
        onClose={() => setPendingDeletePhoto(null)}
        onConfirm={() => {
          if (pendingDeletePhoto) {
            deleteSmilePhoto(pendingDeletePhoto.id)
            setPendingDeletePhoto(null)
            notify('사진을 삭제했어요.')
          }
        }}
        title="이 사진을 삭제할까요?"
        description="삭제한 사진은 되돌릴 수 없어요."
        confirmLabel="삭제하기"
        cancelLabel="취소"
      />
    </div>
  )
}
