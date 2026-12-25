import type { MetadataRoute } from 'next'

// 정적 내보내기(앱 빌드)에서 필요
export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PAWSMILE — 매일의 양치, 더 오래 함께하는 시간',
    short_name: 'PAWSMILE',
    description: '반려견의 구강 관리와 매일의 작은 습관을 함께 기록하는 앱',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafaf7',
    theme_color: '#fafaf7',
    lang: 'ko',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
