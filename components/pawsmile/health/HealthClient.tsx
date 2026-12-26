'use client'

import Link from 'next/link'
import { ChevronRight, MapPin, MessageCircleQuestion } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PetChip } from '@/components/pawsmile/PetChip'
import {
  HEALTH_ARTICLES,
  HEALTH_CATEGORIES,
  getCategory,
  getArticlesByCategory,
  type HealthCategoryId,
} from '@/lib/pawsmile/articles'
import { PROGRAM_STEPS } from '@/lib/pawsmile/program'
import { getProgramStepsDone } from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'

type Filter = 'all' | HealthCategoryId

function ArticleRow({
  slug,
  title,
  image,
  imageAlt,
  categoryLabel,
  readMinutes,
}: {
  slug: string
  title: string
  image: string
  imageAlt: string
  categoryLabel: string
  readMinutes: number
}) {
  return (
    <li>
      <Link href={`/health/${slug}`} className="pressable flex items-center gap-3.5 py-3">
        <img
          src={image}
          alt={imageAlt}
          loading="lazy"
          className="h-[76px] w-[76px] shrink-0 rounded-[18px] object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-semibold text-primary/90">
            {categoryLabel} · {readMinutes}분
          </span>
          <span className="mt-1 block text-pretty text-[15px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
            {title}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
      </Link>
    </li>
  )
}

export function HealthClient() {
  const { data, activePetKey } = usePawsmile()
  const [filter, setFilter] = useState<Filter>('all')
  const [showAll, setShowAll] = useState(false)

  const doneIds = getProgramStepsDone(data, activePetKey)
  const doneCount = PROGRAM_STEPS.filter((step) => doneIds.includes(step.id)).length
  const nextStep = PROGRAM_STEPS.find((step) => !doneIds.includes(step.id)) ?? null

  const featured = useMemo(() => HEALTH_ARTICLES.find((article) => article.featured), [])
  // 구강은 진행률이 있는 실제 적응 프로그램, 나머지는 해당 주제의 대표 가이드로 연결한다.
  const categoryGuide = filter !== 'all' && filter !== 'oral' ? getArticlesByCategory(filter)[0] : undefined
  const list = useMemo(() => {
    if (filter === 'all') {
      return HEALTH_ARTICLES.filter((article) => article.slug !== featured?.slug)
    }
    return getArticlesByCategory(filter).filter((article) => article.slug !== categoryGuide?.slug)
  }, [filter, featured?.slug, categoryGuide?.slug])

  return (
    <div className="screen-enter px-5 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <header className="flex items-end justify-between gap-3 py-2">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">매일의 건강관리</p>
          <h1 className="mt-1 font-serif text-[28px] leading-[1.25] tracking-[-0.035em] text-foreground">
            건강
          </h1>
        </div>
        <PetChip className="mb-1.5" />
      </header>

      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => { setFilter('all'); setShowAll(false) }}
          className={cn(
            'pressable min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold transition-colors',
            filter === 'all'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-line bg-card text-muted-foreground',
          )}
        >
          전체
        </button>
        {HEALTH_CATEGORIES.map((category) => {
          const active = filter === category.id
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={active}
              onClick={() => { setFilter(category.id); setShowAll(false) }}
              className={cn(
                'pressable min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-semibold transition-colors',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-line bg-card text-muted-foreground',
              )}
            >
              {category.tabLabel}
            </button>
          )
        })}
      </div>

      {filter === 'all' && featured ? (
        <Link
          href={`/health/${featured.slug}`}
          data-health-card="all"
          className="pressable mt-3 block overflow-hidden rounded-[26px] border border-line bg-card shadow-[0_1px_2px_rgba(36,55,44,0.03),0_18px_44px_-32px_rgba(36,55,44,0.3)]"
        >
          <span className="block aspect-[16/10] w-full overflow-hidden bg-oat-soft">
            <img
              src={featured.image}
              alt={featured.imageAlt}
              className="h-full w-full object-cover"
              fetchPriority="high"
            />
          </span>
          <span className="block px-4 pb-4 pt-3.5">
            <span className="block text-[12px] font-semibold text-primary/90">
              {getCategory(featured.category).label} · {featured.readMinutes}분
            </span>
            <span className="mt-1.5 block text-balance text-[19px] font-bold leading-snug tracking-[-0.025em] text-foreground">
              {featured.title}
            </span>
            <span className="mt-1.5 block text-pretty text-[13px] leading-relaxed text-muted-foreground">
              {featured.dek}
            </span>
          </span>
        </Link>
      ) : filter !== 'all' ? (
        <p className="mt-3 px-0.5 text-[13px] leading-relaxed text-muted-foreground">
          {getCategory(filter as HealthCategoryId).description}
        </p>
      ) : null}

      {filter === 'oral' ? (
        <Link
          href="/health/program"
          data-health-card="oral"
          className="pressable mt-5 block rounded-[24px] bg-primary px-5 pb-5 pt-5 text-primary-foreground shadow-[0_18px_40px_-24px_rgba(54,92,72,0.7)]"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-primary-foreground/90">
              양치 적응 프로그램
            </span>
            <span className="rounded-full border border-white/20 px-2.5 py-1 text-[12px] font-semibold">
              {doneCount}/{PROGRAM_STEPS.length} 단계
            </span>
          </span>
          <span className="mt-3 block text-[19px] font-bold leading-snug tracking-[-0.025em]">
            {nextStep ? nextStep.title : '다섯 단계를 모두 마쳤어요'}
          </span>
          <span className="mt-1 block text-[13px] leading-relaxed text-primary-foreground/90">
            {nextStep ? nextStep.subtitle : '이제 매일의 양치를 이어가요.'}
          </span>
          <span className="mt-4 flex items-center gap-1.5" aria-hidden="true">
            {PROGRAM_STEPS.map((step) => (
              <span
                key={step.id}
                className={cn(
                  'h-1.5 flex-1 rounded-full transition-colors',
                  doneIds.includes(step.id) ? 'bg-accent' : 'bg-white/20',
                )}
              />
            ))}
          </span>
        </Link>
      ) : categoryGuide ? (
        <Link
          href={`/health/${categoryGuide.slug}`}
          data-health-card={categoryGuide.category}
          className="pressable mt-5 block rounded-[24px] bg-primary px-5 pb-5 pt-5 text-primary-foreground shadow-[0_18px_40px_-24px_rgba(54,92,72,0.7)]"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-primary-foreground/90">
              {getCategory(categoryGuide.category).label} 가이드
            </span>
            <span className="shrink-0 rounded-full border border-white/20 px-2.5 py-1 text-[12px] font-semibold">
              {categoryGuide.readMinutes}분 읽기
            </span>
          </span>
          <span className="mt-3 block text-pretty text-[19px] font-bold leading-snug tracking-[-0.025em]">
            {categoryGuide.title}
          </span>
          <span className="mt-1 block text-pretty text-[13px] leading-relaxed text-primary-foreground/90">
            {categoryGuide.dek}
          </span>
          <span className="mt-4 flex items-center justify-end gap-1.5 text-[12px] font-semibold text-primary-foreground">
            가이드 읽기 <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </span>
        </Link>
      ) : null}

      <section aria-labelledby="articles-heading" className="mt-7">
        <h2
          id="articles-heading"
          className="text-[17px] font-bold tracking-[-0.02em] text-foreground"
        >
          {filter === 'all' ? '이어서 읽어보세요' : getCategory(filter as HealthCategoryId).label}
        </h2>
        {list.length === 0 ? (
          <p className="mt-3 rounded-[20px] border border-dashed border-line px-4 py-6 text-center text-[13px] text-muted-foreground">
            이 카테고리의 글을 준비하고 있어요.
          </p>
        ) : (
          <ul className="mt-1 divide-y divide-line/80">
            {(filter === 'all' && !showAll ? list.slice(0, 5) : list).map((article) => (
              <ArticleRow
                key={article.slug}
                slug={article.slug}
                title={article.title}
                image={article.image}
                imageAlt={article.imageAlt}
                categoryLabel={getCategory(article.category).label}
                readMinutes={article.readMinutes}
              />
            ))}
          </ul>
        )}
        {filter === 'all' && list.length > 5 ? (
          <button type="button" aria-expanded={showAll} onClick={() => setShowAll((current) => !current)}
            className="pressable mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-[16px] border border-line bg-card px-4 text-[13px] font-semibold text-primary">
            {showAll ? '글 접기' : `건강 글 더 보기 (${list.length - 5}편)`}
            <ChevronRight className={cn('h-4 w-4 transition-transform', showAll ? '-rotate-90' : 'rotate-90')} aria-hidden="true" />
          </button>
        ) : null}
      </section>

      <section aria-labelledby="tools-heading" className="mt-7">
        <h2 id="tools-heading" className="text-[17px] font-bold tracking-[-0.02em] text-foreground">
          필요할 때 꺼내 쓰기
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Link
            href="/nearby"
            className="pressable rounded-[22px] border border-line bg-card p-4"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-soft text-primary">
              <MapPin className="h-[20px] w-[20px]" aria-hidden="true" />
            </span>
            <span className="mt-3 block text-[15px] font-bold tracking-[-0.02em] text-foreground">
              우리 동네
            </span>
            <span className="mt-0.5 block text-pretty text-[12px] leading-relaxed text-muted-foreground">
              주변 동물병원과 산책 장소 찾기
            </span>
          </Link>
          <Link
            href="/consult"
            className="pressable rounded-[22px] border border-line bg-card p-4"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-oat-soft text-primary">
              <MessageCircleQuestion className="h-[20px] w-[20px]" aria-hidden="true" />
            </span>
            <span className="mt-3 block text-[15px] font-bold tracking-[-0.02em] text-foreground">
              상담 질문 준비
            </span>
            <span className="mt-0.5 block text-pretty text-[12px] leading-relaxed text-muted-foreground">
              증상을 정리해 물어보기
            </span>
          </Link>
        </div>
      </section>

      <p className="mt-6 px-1 pb-2 text-[12px] leading-relaxed text-muted-foreground">
        건강 정보는 참고용이에요. 아이 상태가 걱정될 때는 수의사와 상담해 주세요.
      </p>
    </div>
  )
}
