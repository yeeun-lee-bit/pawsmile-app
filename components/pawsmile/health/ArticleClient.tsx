'use client'

import Link from 'next/link'
import { ChevronRight, Lightbulb } from 'lucide-react'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import {
  HEALTH_ARTICLES,
  getArticleBySlug,
  getCategory,
} from '@/lib/pawsmile/articles'

export function ArticleClient({ slug }: { slug: string }) {
  const article = getArticleBySlug(slug)

  if (!article) {
    return (
      <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
        <PageHeader title="건강" backHref="/health" />
        <div className="mt-10 rounded-[24px] border border-dashed border-line bg-card/70 px-5 py-9 text-center">
          <p className="text-[16px] font-bold text-foreground">글을 찾을 수 없어요</p>
          <p className="mx-auto mt-2 max-w-[250px] text-pretty text-[13px] leading-relaxed text-muted-foreground">
            다른 건강 이야기를 읽어보세요.
          </p>
          <Link
            href="/health"
            className="pressable mt-5 inline-flex min-h-11 items-center rounded-[17px] bg-primary px-5 text-[15px] font-semibold text-primary-foreground"
          >
            건강 홈으로 가기
          </Link>
        </div>
      </div>
    )
  }

  const category = getCategory(article.category)
  const related = HEALTH_ARTICLES.filter(
    (item) => item.slug !== article.slug && item.category === article.category,
  ).slice(0, 2)

  return (
    <article className="screen-enter pb-[max(env(safe-area-inset-bottom),2rem)]">
      <PageHeader title={category.label} backHref="/health" className="mx-0" />

      <div className="mt-4 px-5">
        <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">
          {category.label} · {article.readMinutes}분
        </p>
        <h1 className="mt-2 text-balance font-sans font-semibold text-[27px] leading-[1.38] tracking-[-0.025em] text-foreground">
          {article.title}
        </h1>
        <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted-foreground">
          {article.dek}
        </p>
      </div>

      <div className="mt-5 px-5">
        <div className="aspect-[16/10] w-full overflow-hidden rounded-[24px] bg-oat-soft">
          <img
            src={article.image}
            alt={article.imageAlt}
            className="h-full w-full object-cover"
            fetchPriority="high"
          />
        </div>
      </div>

      <div className="mt-7 space-y-7 px-5">
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-[18px] font-bold leading-snug tracking-[-0.025em] text-foreground">
              {section.heading}
            </h2>
            <div className="mt-2.5 space-y-3">
              {section.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-pretty text-[15px] leading-[1.72] text-foreground/85"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mx-5 mt-8 flex items-start gap-3 rounded-[22px] bg-oat-soft px-4 py-4">
        <Lightbulb className="mt-0.5 h-[18px] w-[18px] shrink-0 text-primary" aria-hidden="true" />
        <div>
          <p className="text-[13px] font-bold text-foreground">한 가지만 기억한다면</p>
          <p className="mt-1.5 text-pretty text-[14px] leading-relaxed text-foreground/85">
            {article.tip}
          </p>
        </div>
      </div>

      {article.sources ? (
        <section aria-labelledby="source-heading" className="mx-5 mt-6">
          <h2 id="source-heading" className="text-[13px] font-bold text-foreground">
            참고 자료
          </h2>
          <ul className="mt-1.5">
            {article.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex min-h-11 items-center text-[13px] leading-snug text-primary underline [overflow-wrap:anywhere] underline-offset-2"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="mt-8 px-5">
          <h2
            id="related-heading"
            className="text-[17px] font-bold tracking-[-0.02em] text-foreground"
          >
            같은 주제의 이야기
          </h2>
          <ul className="mt-2 divide-y divide-line/80">
            {related.map((item) => (
              <li key={item.slug}>
                <Link href={`/health/${item.slug}`} className="pressable flex items-center gap-3 py-3">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="h-[64px] w-[64px] shrink-0 rounded-[16px] object-cover"
                  />
                  <span className="min-w-0 flex-1 text-pretty text-[15px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                    {item.title}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="mt-7 px-6 text-center text-[12px] leading-relaxed text-muted-foreground">
        이 글은 수의사 감수를 받지 않은 일반적인 건강 정보이며, 아이의 진단이나 치료를 대신하지 않아요.
      </p>
    </article>
  )
}
