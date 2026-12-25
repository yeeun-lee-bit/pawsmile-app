import Link from 'next/link'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'oat' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'icon'

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    'bg-primary text-primary-foreground hover:brightness-95 active:brightness-90 shadow-[0_12px_26px_-14px_rgba(54,92,72,0.6)]',
  secondary: 'bg-sage-soft text-primary hover:bg-[#dfe9db] active:bg-[#d6e3d2]',
  outline: 'border border-line bg-card text-foreground hover:bg-muted active:bg-muted',
  ghost: 'bg-transparent text-foreground hover:bg-muted active:bg-muted',
  oat: 'bg-accent text-accent-foreground hover:brightness-95 active:brightness-90',
  danger: 'bg-clay text-white hover:brightness-95 active:brightness-90',
}

const SIZE_CLASS: Record<Size, string> = {
  sm: 'min-h-11 rounded-[15px] px-4 text-[14px] font-semibold',
  md: 'min-h-12 rounded-[17px] px-5 text-[15px] font-semibold',
  lg: 'min-h-[54px] rounded-[19px] px-6 text-[16px] font-semibold',
  icon: 'h-11 w-11 rounded-full text-[15px]',
}

export function buttonClass({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: Variant
  size?: Size
  className?: string
} = {}): string {
  return cn(
    'pressable inline-flex items-center justify-center gap-2 whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-45',
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    className,
  )
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />
}

export function IconButton({
  label,
  variant = 'ghost',
  className,
  children,
  ...props
}: ComponentProps<'button'> & {
  label: string
  variant?: Variant
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(buttonClass({ variant, size: 'icon' }), className)}
      {...props}
    >
      {children}
    </button>
  )
}
