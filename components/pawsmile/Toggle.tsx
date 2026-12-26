'use client'

import { cn } from '@/lib/utils'

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'pressable relative h-[30px] w-[50px] shrink-0 before:absolute before:-inset-x-1 before:-inset-y-2 before:content-[""] rounded-full transition-colors duration-200 disabled:opacity-40',
        checked ? 'bg-primary' : 'bg-line',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-[3px] h-6 w-6 rounded-full bg-card shadow-[0_2px_6px_rgba(36,55,44,0.22)] transition-transform duration-200',
          checked ? 'translate-x-[23px]' : 'translate-x-[3px]',
        )}
      />
    </button>
  )
}
