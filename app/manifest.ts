import type { MetadataRoute } from 'next'
import { tr } from '@/lib/i18n'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: tr("PAWSMILE — 반려견 구강관리"),
    short_name: 'PAWSMILE',
    lang: 'ko',
    start_url: '/home',
    display: 'standalone',
    background_color: '#1d3125',
    theme_color: '#1d3125',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
