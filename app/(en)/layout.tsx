import type { Viewport } from 'next'
import '@fontsource-variable/noto-sans-kr/index.css'
import '../globals.css'

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1d3125' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
