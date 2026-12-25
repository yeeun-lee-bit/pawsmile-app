import type { Metadata } from 'next'
import { ArticleClient } from '@/components/pawsmile/health/ArticleClient'
import { HEALTH_ARTICLES, getArticleBySlug } from '@/lib/pawsmile/articles'

export function generateStaticParams() {
  return HEALTH_ARTICLES.map((article) => ({ slug: article.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) return { title: '건강' }
  return { title: article.title, description: article.dek }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ArticleClient slug={slug} />
}
