import type { MetadataRoute } from 'next'
import { PAGES, SITE_URL, sitePath } from '@/lib/site/config'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((page) => {
    const languages = { ko: SITE_URL + sitePath(page, 'ko'), en: SITE_URL + sitePath(page, 'en') }
    return (['ko', 'en'] as const).map((locale) => ({ url: languages[locale], alternates: { languages } }))
  })
}
