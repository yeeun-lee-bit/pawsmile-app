'use client'

import Link from 'next/link'
import { CalendarHeart, Camera, HeartPulse, House, PawPrint, type LucideIcon } from 'lucide-react'
import { usePath } from '@/lib/pawsmile/usePath'
import { cn } from '@/lib/utils'

const TAB_PATHS = ['/', '/record', '/check', '/health', '/ourhome'] as const

const LEFT_TABS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/', label: '홈', icon: PawPrint },
  { href: '/record', label: '기록', icon: CalendarHeart },
]

const RIGHT_TABS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/health', label: '건강', icon: HeartPulse },
  { href: '/ourhome', label: '우리집', icon: House },
]

function isTabPath(pathname: string): boolean {
  return (TAB_PATHS as readonly string[]).includes(pathname)
}

export function BottomNav() {
  const pathname = usePath()
  if (!isTabPath(pathname)) return null

  const renderTab = (tab: { href: string; label: string; icon: LucideIcon }) => {
    const active = pathname === tab.href
    const Icon = tab.icon
    return (
      <Link
        key={tab.href}
        href={tab.href}
        aria-current={active ? 'page' : undefined}
        onClick={() => {
          if (active) window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        className="pressable flex min-h-[58px] flex-col items-center justify-center gap-1 pb-1"
      >
        <span
          className={cn(
            'flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200',
            active ? 'bg-sage-soft text-primary' : 'text-muted-foreground',
          )}
        >
          <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.35 : 1.9} aria-hidden="true" />
        </span>
        <span
          className={cn(
            'text-[11px] leading-none tracking-[-0.01em] transition-colors',
            active ? 'font-bold text-primary' : 'font-medium text-muted-foreground',
          )}
        >
          {tab.label}
        </span>
      </Link>
    )
  }

  const cameraActive = pathname === '/check'

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[430px] border-t border-line/75 bg-card/94 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-1.5 shadow-[0_-10px_30px_rgba(36,55,44,0.05)] backdrop-blur-xl"
    >
      <div className="grid grid-cols-5 items-end [&>*]:min-w-0">
        {LEFT_TABS.map(renderTab)}
        <Link
          href="/check"
          aria-label="촬영"
          aria-current={cameraActive ? 'page' : undefined}
          onClick={() => {
            if (cameraActive) window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="pressable flex flex-col items-center justify-end gap-1 pb-1"
        >
          <span
            className={cn(
              'flex h-[54px] w-[54px] items-center justify-center rounded-full text-primary-foreground shadow-[0_6px_14px_-5px_rgba(36,55,44,0.28)] ring-[5px] ring-background transition-colors',
              cameraActive ? 'bg-garden-deep' : 'bg-primary',
            )}
          >
            <Camera className="h-[24px] w-[24px]" strokeWidth={2} aria-hidden="true" />
          </span>
          <span
            className={cn(
              'text-[11px] leading-none',
              cameraActive ? 'font-bold text-primary' : 'font-medium text-muted-foreground',
            )}
          >
            촬영
          </span>
        </Link>
        {RIGHT_TABS.map(renderTab)}
      </div>
    </nav>
  )
}
