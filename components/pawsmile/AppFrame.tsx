'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { todayKey } from '@/lib/pawsmile/date'
import { isNativeApp } from '@/lib/pawsmile/native'
import { usePawsmile } from '@/lib/pawsmile/store'
import { usePath } from '@/lib/pawsmile/usePath'
import { cn } from '@/lib/utils'
import { AmbientMusic } from './AmbientMusic'
import { BottomNav } from './BottomNav'
import { BrandLockup } from './Brand'
import { Button } from './Button'
import { KeyboardInset } from './KeyboardInset'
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
  // 저장소가 응답하지 않을 때 빈 화면에 갇히지 않게 한다. 기록은 건드리지 않고 다시 열기만 한다.
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 10_000)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background">
      <BrandLockup />
      <span className="h-1 w-8 animate-pulse rounded-full bg-oat" aria-hidden="true" />
      <span className="sr-only">PAWSMILE을 준비하고 있어요</span>
      {slow ? (
        <div className="px-6 text-center">
          <p role="status" className="text-pretty text-[14px] leading-relaxed text-muted-foreground">
            기록을 불러오는 데 시간이 걸리고 있어요. 저장된 기록은 그대로 있어요.
          </p>
          <Button variant="secondary" className="mt-4" onClick={() => window.location.reload()}>
            다시 시도
          </Button>
        </div>
      ) : null}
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
        'pointer-events-none fixed inset-x-0 z-[110] mx-auto flex w-full max-w-[430px] justify-center px-5',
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

/** 예시 체험 중임을 모든 화면 위에 알린다. 끝내면 실제 기록으로 돌아간다. */
function DemoBar() {
  const { endDemo } = usePawsmile()
  const router = useRouter()
  return (
    <div className="flex items-center justify-between gap-3 bg-oat-soft pb-1 pl-5 pr-2 pt-[max(env(safe-area-inset-top),0.25rem)]">
      <p className="min-w-0 text-[12px] font-semibold leading-snug text-foreground">
        예시 체험 중이에요. 기록은 저장되지 않아요.
      </p>
      <button
        type="button"
        onClick={() => {
          endDemo()
          router.replace('/')
          window.scrollTo(0, 0)
        }}
        className="pressable min-h-11 shrink-0 rounded-full px-3 text-[13px] font-bold text-primary"
      >
        끝내기
      </button>
    </div>
  )
}

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePath()
  const { hydrated, data, savedData, toast, demoMode, startDemo, endDemo, completeOnboarding, notify } = usePawsmile()
  const isTab = TAB_PATHS.includes(pathname)
  const completeOnboardingAfterDemo = useRef(false)
  const dayKey = useDayKey()

  // 예시 기록은 사용자 화면에 노출하지 않는다. 시험·소개용으로 웹에서 ?demo=1일 때만 켠다.
  useEffect(() => {
    if (!isNativeApp() && new URLSearchParams(window.location.search).get('demo') === '1') startDemo()
  }, [startDemo])

  // 예시를 보다가 등록을 시작하면 예시를 닫아, 실제 아이가 예시에 섞이거나 사라지지 않게 한다.
  const leavingDemo = demoMode && pathname === '/pets/new'
  useEffect(() => {
    if (!leavingDemo) return
    if (!savedData.onboardedAt) completeOnboardingAfterDemo.current = true
    endDemo()
    notify('예시 체험을 끝냈어요. 이제부터의 기록은 저장돼요.')
  }, [leavingDemo, savedData.onboardedAt, endDemo, notify])
  useEffect(() => {
    if (demoMode || !completeOnboardingAfterDemo.current) return
    completeOnboardingAfterDemo.current = false
    completeOnboarding(null)
  }, [demoMode, completeOnboarding])

  return (
    <div className="flex min-h-dvh justify-center bg-canvas">
      <NativeBridge />
      <KeyboardInset />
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
            {demoMode ? <DemoBar /> : null}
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
