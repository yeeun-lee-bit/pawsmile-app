import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Check, ChevronRight, Lightbulb, ListChecks } from 'lucide-react'
import { ARTICLES, getArticle } from '@/lib/content'

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = getArticle(slug)
  if (!article) return { title: '구강 교육' }
  return {
    title: article.title,
    description: article.excerpt,
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = getArticle(slug)
  if (!article) notFound()

  const related = ARTICLES.filter(
    (candidate) =>
      candidate.slug !== article.slug &&
      (candidate.tag === article.tag || candidate.stage === article.stage),
  ).slice(0, 2)

  return (
    <article className="anim-rise pb-10">
      <div className="relative h-[248px] w-full overflow-hidden bg-muted">
        <Image
          src={article.cover}
          alt={article.coverAlt}
          fill
          priority
          sizes="(min-width: 1024px) 412px, 100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-forest/35"
        />
        <Link
          href="/care"
          aria-label="케어 허브로 돌아가기"
          className="safe-top absolute left-5 top-0 z-10 grid size-10 place-items-center rounded-full border border-border/60 bg-card/90 text-foreground shadow-sm backdrop-blur transition hover:bg-card active:scale-95"
        >
          <ArrowLeft className="size-[18px]" />
        </Link>
        <span className="absolute right-5 top-[max(1.15rem,env(safe-area-inset-top))] rounded-full bg-card/90 px-3 py-1.5 text-[11px] font-semibold text-forest backdrop-blur">
          {article.tag}
        </span>
      </div>

      <div className="relative -mt-5 rounded-t-[2rem] bg-background px-5 pt-6">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-sage-500">
          읽는 시간 {article.minutes}분
        </p>
        <h1 className="mt-1.5 text-[24px] font-bold leading-[1.3] tracking-tight text-balance">
          {article.title}
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{article.excerpt}</p>

        <div className="mt-6 space-y-6">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-[16px] font-bold leading-snug tracking-tight text-foreground">
                {section.heading}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.8] text-foreground/85">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-7 flex gap-3 rounded-[1.5rem] bg-secondary p-4">
          <Lightbulb className="mt-0.5 size-[18px] shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-sage-600">VET TIP</p>
            <p className="mt-1 text-[13px] leading-relaxed text-secondary-foreground">{article.tip}</p>
          </div>
        </div>

        <section className="mt-4 rounded-[1.5rem] border border-border/80 bg-card p-4">
          <h2 className="flex items-center gap-1.5 text-[13.5px] font-bold tracking-tight">
            <ListChecks className="size-4 text-primary" aria-hidden="true" />
            오늘 해볼 것
          </h2>
          <ul className="mt-3 space-y-2.5">
            {article.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[13px] leading-snug text-foreground">
                <span className="mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-md bg-secondary text-primary">
                  <Check className="size-3" strokeWidth={2.8} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <Link
          href="/care/training"
          className="mt-4 flex items-center gap-3.5 rounded-[1.6rem] bg-forest p-4 text-cream transition active:scale-[0.995]"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream/10">
            <ListChecks className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold tracking-[0.18em] text-sage-300">
              4-WEEK PROGRAM
            </span>
            <span className="mt-0.5 block text-[13.5px] font-bold">양치 적응 훈련 이어가기</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-cream/60" aria-hidden="true" />
        </Link>

        {related.length > 0 && (
          <section className="mt-7" aria-label="함께 읽으면 좋은 콘텐츠">
            <h2 className="text-[15px] font-bold tracking-tight">함께 읽으면 좋아요</h2>
            <ul className="mt-3 space-y-2.5">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/care/learn/${item.slug}`}
                    className="flex items-center gap-3.5 rounded-[1.5rem] border border-border/80 bg-card p-3 transition hover:border-sage-300"
                  >
                    <span className="h-16 w-16 shrink-0 overflow-hidden rounded-[1.1rem] bg-muted">
                      <Image
                        src={item.cover}
                        alt=""
                        width={64}
                        height={64}
                        className="size-full object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-semibold tracking-wider text-sage-500">
                        {item.tag} · {item.minutes}분
                      </span>
                      <span className="mt-0.5 block text-[13px] font-bold leading-snug tracking-tight text-balance">
                        {item.title}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}
