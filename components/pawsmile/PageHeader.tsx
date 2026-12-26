'use client'

import { ChevronLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  backHref = '/',
  right,
  transparent = false,
  className,
}: {
  title?: string
  backHref?: string
  right?: ReactNode
  transparent?: boolean
  className?: string
}) {
  const router = useRouter()

  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
    } else {
      router.push(backHref)
    }
  }

  return (
    <header
      className={cn(
        'safe-top sticky top-0 z-40 -mx-5 flex h-[calc(58px+env(safe-area-inset-top))] items-center justify-between gap-2 px-3',
        transparent
          ? 'bg-transparent'
          : 'border-b border-line/70 bg-background/88 backdrop-blur-xl',
        className,
      )}
    >
      <button
        type="button"
        onClick={goBack}
        aria-label="뒤로 가기"
        className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-muted active:bg-muted"
      >
        <ChevronLeft className="h-[24px] w-[24px]" strokeWidth={2.1} />
      </button>
      <div className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold tracking-[-0.01em] text-foreground">
        {title}
      </div>
      <div className="flex h-11 min-w-11 shrink-0 items-center justify-end">{right}</div>
    </header>
  )
}

export function LargeTitle({
  children,
  sub,
  right,
  className,
}: {
  children: ReactNode
  sub?: ReactNode
  right?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-end justify-between gap-3', className)}>
      <div className="min-w-0">
        <h1 className="font-sans font-semibold text-[28px] leading-[1.3] tracking-[-0.025em] text-foreground">
          {children}
        </h1>
        {sub ? <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{sub}</p> : null}
      </div>
      {right ? <div className="shrink-0 pb-1">{right}</div> : null}
    </div>
  )
}
