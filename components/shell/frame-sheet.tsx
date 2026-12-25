'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

interface FrameSheetProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  placement?: 'bottom' | 'center'
  children: React.ReactNode
  footer?: React.ReactNode
}

/**
 * A modal that stays inside the phone frame: it portals into #phone-frame so the
 * app keeps its device presentation on desktop instead of covering the whole viewport.
 */
export function FrameSheet({
  open,
  onClose,
  title,
  description,
  placement = 'bottom',
  children,
  footer,
}: FrameSheetProps) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setHost(document.getElementById('phone-frame'))
  }, [])

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    dialog?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !dialog) return
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    const scroller = document.getElementById('app-scroll')
    const previousOverflow = scroller?.style.overflow
    if (scroller) scroller.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (scroller) scroller.style.overflow = previousOverflow ?? ''
      previouslyFocused?.focus?.()
    }
  }, [open, host, onClose])

  if (!open || !host) return null

  const center = placement === 'center'

  return createPortal(
    <div className="absolute inset-0 z-50 flex">
      
      <button
        type="button"
        aria-label={tr("시트 닫기")}
        onClick={onClose}
        className="anim-fade absolute inset-0 cursor-default bg-forest/45 backdrop-blur-[2px]"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          'anim-rise relative z-10 flex w-full flex-col overflow-hidden bg-card text-card-foreground shadow-[0_-20px_60px_-30px_rgba(29,49,37,0.5)]',
          center
            ? 'm-auto max-h-[86%] w-[calc(100%-2.75rem)] rounded-[1.9rem] shadow-[0_30px_60px_-25px_rgba(29,49,37,0.55)]'
            : 'mt-auto max-h-[90%] rounded-t-[2rem]',
        )}
      >
        
        {!center && (
          <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-border" aria-hidden="true" />
        )}
        <header className="flex items-start justify-between gap-3 px-5 pb-3 pt-4">
          
          <div className="min-w-0">
            
            <h2 className="text-[18px] font-bold tracking-tight text-foreground">{title}</h2>
            {description && (
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr("닫기")}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            
            <X className="size-4" />
          </button>
        </header>
        <div className="no-scrollbar overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
        {footer && <div className="safe-bottom border-t border-border/70 px-5 pt-3.5">{footer}</div>}
      </div>
    </div>,
    host,
  )
}
