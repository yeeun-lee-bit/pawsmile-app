'use client'

import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cn } from '@/lib/utils'
import type { Pet } from '@/lib/types'
import { tr } from '@/lib/i18n'

export function ScreenHeader({
  title,
  eyebrow,
  backHref,
  right,
  className,
}: {
  title: string
  eyebrow?: string
  backHref?: string
  right?: React.ReactNode
  className?: string
}) {
  return (
    <header
      className={cn(
        'safe-top sticky top-0 z-20 flex items-center gap-3 bg-background/88 px-5 pb-3 backdrop-blur-md',
        className,
      )}
    >
      
      {backHref && (
        <Link
          href={backHref}
          aria-label={tr("뒤로 가기")}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
        >
          
          <ArrowLeft className="size-[18px]" />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        
        {eyebrow && (
          <p className="text-[10px] font-semibold tracking-[0.22em] text-sage-500">{eyebrow}</p>
        )}
        <h1 className="truncate text-[22px] font-bold leading-tight tracking-tight">{title}</h1>
      </div>
      {right}
    </header>
  )
}

export function SectionTitle({
  title,
  eyebrow,
  actionLabel,
  actionHref,
  className,
}: {
  title: string
  eyebrow?: string
  actionLabel?: string
  actionHref?: string
  className?: string
}) {
  return (
    <div className={cn('mb-3 flex items-end justify-between gap-3', className)}>
      
      <div className="min-w-0">
        
        {eyebrow && (
          <p className="text-[10px] font-semibold tracking-[0.2em] text-sage-500">{eyebrow}</p>
        )}
        <h2 className="mt-0.5 text-[16px] font-bold leading-snug tracking-tight text-foreground">
          
          {title}
        </h2>
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex shrink-0 items-center gap-0.5 rounded-lg py-1 text-[12.5px] font-semibold text-primary transition hover:text-sage-700"
        >
          
          {actionLabel}
          <ChevronRight className="size-3.5" />
        </Link>
      )}
    </div>
  )
}

const AVATAR_SIZES = {
  xs: 'size-7',
  sm: 'size-10',
  md: 'size-12',
  lg: 'size-16',
  xl: 'size-20',
} as const

export function PetAvatar({
  pet,
  size = 'md',
  className,
}: {
  pet: Pick<Pet, 'avatar' | 'name'>
  size?: keyof typeof AVATAR_SIZES
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-block shrink-0 overflow-hidden rounded-full bg-sage-100 ring-1 ring-border',
        AVATAR_SIZES[size],
        className,
      )}
    >
      
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pet.avatar} alt={tr("{0} 사진", [pet.name])} className="size-full object-cover" />
    </span>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-[1.7rem] border border-dashed border-border bg-card/70 px-6 py-9 text-center',
        className,
      )}
    >
      
      <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
        
        <Icon className="size-5" />
      </span>
      <p className="mt-4 text-[15px] font-bold tracking-tight text-foreground">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-[17rem] text-[13px] leading-relaxed text-muted-foreground">
          
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
  className,
}: {
  label: string
  htmlFor?: string
  required?: boolean
  hint?: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      
      <label htmlFor={htmlFor} className="flex items-center gap-1 text-[12.5px] font-semibold text-foreground">
        
        {label}
        {required && (
          <span className="text-clay" aria-hidden="true">
            
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="text-[11.5px] font-medium text-clay">
          
          {error}
        </p>
      )}
    </div>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  size = 'md',
}: {
  options: { value: T; label: string; icon?: LucideIcon }[]
  value: T
  onChange: (value: T) => void
  ariaLabel: string
  className?: string
  size?: 'sm' | 'md'
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn('flex rounded-full bg-muted p-1', className)}
    >
      
      {options.map((opt) => {
        const active = opt.value === value
        const Icon = opt.icon
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'inline-flex flex-1 items-center justify-center gap-1.5 rounded-full font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              size === 'md' ? 'h-9 px-3 text-[13.5px]' : 'h-8 px-2.5 text-[12.5px]',
              active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            
            {Icon && <Icon className="size-4" />}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function ChipToggle({
  selected,
  onClick,
  children,
  className,
  hint,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
  hint?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'rounded-2xl border px-3.5 py-2.5 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[0.98]',
        selected
          ? 'border-primary bg-secondary text-secondary-foreground shadow-[inset_0_0_0_1px_var(--primary)]'
          : 'border-border bg-card text-foreground hover:border-sage-300',
        className,
      )}
    >
      
      <span className="block text-[13.5px] font-semibold leading-snug">{children}</span>
      {hint && (
        <span className={cn('mt-0.5 block text-[11.5px] leading-snug', selected ? 'text-sage-700' : 'text-muted-foreground')}>
          
          {hint}
        </span>
      )}
    </button>
  )
}

export function Toggle({
  checked,
  onChange,
  id,
  label,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  id?: string
  label?: string
}) {
  return (
    <SwitchPrimitive.Root
      id={id}
      checked={checked}
      onCheckedChange={(next) => onChange(Boolean(next))}
      aria-label={label}
      className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-input p-0.5 outline-none transition-colors data-checked:bg-primary focus-visible:ring-3 focus-visible:ring-ring/30"
    >
      
      <SwitchPrimitive.Thumb className="block size-6 rounded-full bg-cream shadow-[0_1px_3px_rgba(31,38,32,0.3)] transition-transform data-checked:translate-x-5 data-unchecked:translate-x-0" />
    </SwitchPrimitive.Root>
  )
}

export function StatTile({
  icon: Icon,
  label,
  value,
  unit,
  className,
}: {
  icon?: LucideIcon
  label: string
  value: string | number
  unit?: string
  className?: string
}) {
  return (
    <div className={cn('rounded-[1.4rem] border border-border/80 bg-card p-4', className)}>
      
      <div className="flex items-center gap-1.5 text-muted-foreground">
        
        {Icon && <Icon className="size-3.5" />}
        <span className="text-[11.5px] font-medium">{label}</span>
      </div>
      <p className="mt-2 flex items-baseline gap-1">
        
        <span className="font-serif text-[30px] leading-none tracking-tight text-foreground tabular-nums">
          
          {value}
        </span>
        {unit && <span className="text-[12px] font-medium text-muted-foreground">{unit}</span>}
      </p>
    </div>
  )
}

export function BackChip({ href, label = tr("뒤로") }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-full border border-border bg-card/90 px-3 py-1.5 text-[12px] font-semibold text-foreground backdrop-blur transition hover:bg-card"
    >
      
      <ArrowLeft className="size-3.5" />
      {label}
    </Link>
  )
}
