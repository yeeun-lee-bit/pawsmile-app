import * as React from 'react'
import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex min-h-24 w-full rounded-xl border border-input bg-card px-3.5 py-3 text-[15px] leading-relaxed text-foreground transition-colors outline-none placeholder:text-muted-foreground/75 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-clay aria-invalid:ring-3 aria-invalid:ring-clay/15',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
