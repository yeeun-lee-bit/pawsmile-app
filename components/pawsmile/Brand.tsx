import { cn } from '@/lib/utils'

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-baseline font-sans font-extrabold tracking-[-0.055em] text-foreground',
        className,
      )}
    >
      pawsmile
      <span aria-hidden="true" className="ml-[1px] text-[#b78754]">
        .
      </span>
    </span>
  )
}

const TOOTH_PATH =
  'M12 4.35C10.05 3 6.9 3.1 5.25 5.2 3.4 7.55 3.8 11.25 4.7 14.2c.5 1.7.9 4.6 2.6 4.9 1.5.3 1.7-2.7 2.6-4.1.4-.6 1.1-.6 1.5 0 .9 1.4 1.1 4.4 2.6 4.1 1.7-.3 2.1-3.2 2.6-4.9.9-2.95 1.3-6.65-.6-9C16.6 3.1 13.95 3 12 4.35Z'

export function ToothIcon({
  className,
  sparkle = false,
}: {
  className?: string
  sparkle?: boolean
}) {
  return (
    <svg viewBox="0 0 24 24" className={cn('h-5 w-5', className)} aria-hidden="true" fill="none">
      <path d={TOOTH_PATH} fill="currentColor" />
      {sparkle ? (
        <path
          d="M19.2 2.7l.45 1.25 1.25.45-1.25.45L19.2 6.1l-.45-1.25-1.25-.45 1.25-.45.45-1.25Z"
          fill="currentColor"
          className="sparkle-twinkle"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ) : null}
    </svg>
  )
}

/** 브랜드 심볼인 발바닥. 앱 아이콘(public/icon.svg)과 같은 그림 */
function PawMark() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true" fill="currentColor">
      <ellipse cx="32" cy="41" rx="12.5" ry="10.5" />
      <ellipse cx="17.5" cy="29" rx="5" ry="6.5" transform="rotate(-22 17.5 29)" />
      <ellipse cx="26" cy="19.5" rx="5" ry="6.8" transform="rotate(-8 26 19.5)" />
      <ellipse cx="38" cy="19.5" rx="5" ry="6.8" transform="rotate(8 38 19.5)" />
      <ellipse cx="46.5" cy="29" rx="5" ry="6.5" transform="rotate(22 46.5 29)" />
    </svg>
  )
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-[14px] bg-[#1D3125] text-[#F6F3E9]',
        className,
      )}
    >
      <PawMark />
    </span>
  )
}

export function BrandLockup({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <BrandMark className={compact ? 'h-8 w-8 rounded-[11px]' : undefined} />
      <Wordmark className={compact ? 'text-[20px]' : 'text-[24px]'} />
    </span>
  )
}
