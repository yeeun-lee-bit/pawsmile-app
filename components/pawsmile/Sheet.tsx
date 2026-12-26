'use client'

import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { BACK_EVENT } from '@/lib/pawsmile/native'
import { Button, IconButton } from './Button'

function useDialogBehavior(open: boolean, onClose: () => void, panelRef: RefObject<HTMLDivElement | null>) {
  // onClose는 부모가 다시 그려질 때마다 새 함수가 된다. 이것 때문에 아래 효과가 다시 실행되면
  // 글자를 입력할 때마다 초점을 빼앗아 키보드가 닫히고 한글 조합이 깨지므로 ref로만 읽는다.
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => {
      if (!panelRef.current?.contains(document.activeElement)) panelRef.current?.focus()
    }, 30)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) {
        event.preventDefault()
        panelRef.current.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const handleBack = (event: Event) => {
      if (event.defaultPrevented) return
      event.preventDefault()
      closeRef.current()
    }

    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener(BACK_EVENT, handleBack)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener(BACK_EVENT, handleBack)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [open, panelRef])
}

export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  hideClose = false,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
  hideClose?: boolean
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  useDialogBehavior(open, onClose, panelRef)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80]" role="presentation">
      <button
        type="button"
        aria-label="닫기"
        tabIndex={-1}
        onClick={onClose}
        className="backdrop-in absolute inset-0 h-full w-full cursor-default bg-foreground/35 backdrop-blur-[2px]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-[var(--keyboard,0px)] mx-auto flex w-full max-w-[430px] justify-center">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="sheet-panel pointer-events-auto max-h-[calc(90dvh-var(--keyboard,0px))] w-full overflow-y-auto rounded-t-[30px] bg-card px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-2.5 shadow-[0_-24px_70px_rgba(36,55,44,0.2)] outline-none"
        >
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 pb-1">
              <h2 id={titleId} className="text-balance text-[19px] font-bold tracking-[-0.025em] text-foreground">
                {title}
              </h2>
              {description ? (
                <p className="mt-1.5 text-pretty text-[14px] leading-relaxed text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
            {!hideClose ? (
              <IconButton label="닫기" onClick={onClose} className="-mr-2 -mt-1 shrink-0 text-muted-foreground">
                <X className="h-5 w-5" />
              </IconButton>
            ) : null}
          </div>
          {children ? <div className="mt-4">{children}</div> : null}
          {footer ? <div className="mt-6">{footer}</div> : null}
        </div>
      </div>
    </div>
  )
}

export function ConfirmSheet({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  tone = 'danger',
  children,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  children?: ReactNode
}) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <div className="flex gap-2.5">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            className="flex-1"
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      {children}
    </Sheet>
  )
}
