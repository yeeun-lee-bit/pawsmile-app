import type { Metadata } from 'next'

export type SiteLocale = 'ko' | 'en'

const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
/** 배포 주소. Vercel이 아니면 NEXT_PUBLIC_SITE_URL을 꼭 설정하세요. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : 'http://localhost:3000')).replace(/\/$/, '')

export const PAGES = ['about', 'beta', 'feedback'] as const
export type SitePage = (typeof PAGES)[number]

export const sitePath = (page: SitePage, locale: SiteLocale) => (locale === 'ko' ? `/${page}` : page === 'about' ? '/en' : `/en/${page}`)

export function pageMetadata(page: SitePage, locale: SiteLocale, title: string, description: string): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description,
    alternates: {
      canonical: sitePath(page, locale),
      languages: { ko: sitePath(page, 'ko'), en: sitePath(page, 'en'), 'x-default': sitePath(page, 'en') },
    },
    openGraph: {
      type: 'website',
      siteName: 'PAWSMILE',
      url: sitePath(page, locale),
      title,
      description,
      locale: locale === 'ko' ? 'ko_KR' : 'en_US',
      images: [{ url: '/images/hero-dog.png', alt: 'PAWSMILE' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/images/hero-dog.png'] },
    icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }] },
  }
}
