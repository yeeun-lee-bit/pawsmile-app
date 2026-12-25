'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { todayKey } from '@/lib/pawsmile/date'
import { usePawsmile } from '@/lib/pawsmile/store'
import { usePath } from '@/lib/pawsmile/usePath'
import { cn } from '@/lib/utils'
import { AmbientMusic } from './AmbientMusic'
import { BottomNav } from './BottomNav'
import { BrandLockup } from './Brand'
import { NativeBridge } from './NativeBridge'
import { Onboarding } from './Onboarding'

const TAB_PATHS = ['/', '/record', '/check', '/health', '/ourhome']

/** 앱을 켜 둔 채 날짜가 바뀐 뒤 돌아오면 '오늘' 화면을 새 날짜로 다시 그린다. */
function useDayKey(): string {
  const [day, setDay] = useState('')
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) setDay(todayKey())
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])
  return day
}

function Splash() {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background">
      <BrandLockup />
      <span className="h-1 w-8 animate-pulse rounded-full bg-oat" aria-hidden="true" />
      <span className="sr-only">PAWSMILE을 준비하고 있어요</span>
    </main>
  )
}

function Toast({
  toast,
  isTab,
}: {
  toast: { id: number; message: string } | null
  isTab: boolean
}) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed left-1/2 z-[110] flex w-full max-w-[430px] -translate-x-1/2 justify-center px-5',
        isTab
          ? 'bottom-[calc(5.9rem+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(1.5rem+env(safe-area-inset-bottom))]',
      )}
    >
      {toast ? (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="toast-in max-w-full rounded-2xl bg-foreground px-4 py-3 text-center text-[14px] font-medium leading-snug text-background shadow-[0_16px_36px_rgba(36,55,44,0.28)]"
        >
          {toast.message}
        </div>
      ) : null}
    </div>
  )
}

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePath()
  const { hydrated, data, toast } = usePawsmile()
  const isTab = TAB_PATHS.includes(pathname)
  const dayKey = useDayKey()

  return (
    <div className="flex min-h-dvh justify-center bg-canvas">
      <NativeBridge />
      <div className="relative min-h-dvh w-full max-w-[430px] bg-background md:shadow-[0_0_80px_rgba(36,55,44,0.09)]">
        {!hydrated ? (
          <Splash />
        ) : !data.onboardedAt ? (
          <main id="main" className="min-h-dvh">
            <Onboarding />
          </main>
        ) : (
          <>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[130] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-primary-foreground"
            >
              본문으로 건너뛰기
            </a>
            <main
              key={isTab ? dayKey : 'page'}
              id="main"
              className={cn('min-h-dvh', isTab && 'pb-[calc(5.75rem+env(safe-area-inset-bottom))]')}
            >
              {children}
            </main>
            {isTab ? <BottomNav /> : null}
            <AmbientMusic />
          </>
        )}
        {hydrated ? <Toast toast={toast} isTab={isTab && Boolean(data.onboardedAt)} /> : null}
      </div>
    </div>
  )
}
