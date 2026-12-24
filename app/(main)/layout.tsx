import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/noto-sans-kr/index.css'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import { RegisterServiceWorker } from '@/components/register-sw'
import { Providers } from '@/components/providers'
import '../globals.css'
import { tr } from '@/lib/i18n'

const title = tr("PAWSMILE — 반려견 구강관리")
const description =
  tr("매일 2분 양치를 습관으로. 반려견의 구강 건강을 기록하고 돌보는 프리미엄 펫 헬스케어 앱, 포스마일.")

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'PAWSMILE', statusBarStyle: 'default' },
  title: {
    default: title,
    template: '%s · PAWSMILE',
  },
  description,
  applicationName: 'PAWSMILE',
  keywords: [tr("강아지 양치"), tr("반려견 구강관리"), tr("강아지 치석"), tr("구강 사진"), 'PAWSMILE', tr("포스마일")],
  openGraph: {
    title,
    description,
    siteName: 'PAWSMILE',
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: '/icons/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light',
  themeColor: '#1d3125',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className="bg-background">
      
      <body className="min-h-dvh font-sans antialiased">
        
        <Providers>{children}</Providers>
        {process.env.VERCEL === '1' && !process.env.NEXT_PUBLIC_STATIC && <Analytics />}
        <RegisterServiceWorker />
      </body>
    </html>
  )
}
