import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site/config'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  // 앱 화면은 기기에만 저장되는 개인 기록 화면이라 검색에 올리지 않습니다.
  const disallow = ['/home', '/onboarding', '/capture', '/care', '/records', '/my']
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      { userAgent: ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Googlebot', 'Bingbot'], allow: '/', disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
