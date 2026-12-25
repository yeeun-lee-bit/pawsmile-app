import '@fontsource/gowun-batang/400.css'
import '@fontsource/gowun-batang/700.css'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { AppFrame } from '@/components/pawsmile/AppFrame'
import { PawsmileProvider } from '@/lib/pawsmile/store'

const pretendard = localFont({
  src: '../public/fonts/PretendardVariable.woff2',
  variable: '--font-pretendard',
  weight: '45 920',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'PAWSMILE | 매일의 양치, 더 오래 함께하는 시간',
    template: '%s | PAWSMILE',
  },
  description:
    '반려견의 구강 관리와 매일의 작은 습관을 함께 기록하는 앱, PAWSMILE.',
  applicationName: 'PAWSMILE',
  appleWebApp: {
    capable: true,
    title: 'PAWSMILE',
    statusBarStyle: 'default',
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
    date: false,
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
  colorScheme: 'light',
  themeColor: '#fafaf7',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body>
        <PawsmileProvider>
          <AppFrame>{children}</AppFrame>
        </PawsmileProvider>
        {process.env.NODE_ENV === 'production' && process.env.PAWSMILE_STATIC !== '1' && <Analytics />}
      </body>
    </html>
  )
}
