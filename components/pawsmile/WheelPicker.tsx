'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { playTick } from '@/lib/pawsmile/sound'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'

export interface WheelOption {
  value: string
  label: string
}

export function WheelPicker({
  options,
  value,
  onChange,
  ariaLabel,
  visibleCount = 5,
  itemHeight = 40,
  className,
}: {
  options: WheelOption[]
  value: string
  onChange: (value: string) => void
  ariaLabel: string
  visibleCount?: number
  itemHeight?: number
  className?: string
}) {
  const { data } = usePawsmile()
  const soundEnabled = data.settings.soundEnabled
  const containerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | null>(null)
  const committedRef = useRef(value)
  // 항목을 눌러 자동으로 굴러가는 동안의 목적지. 지나가는 항목이 선택되지 않게 한다.
  const targetRef = useRef<number | null>(null)
  // 화면의 굴림 위치가 이미 나타내고 있는 순서. 다른 목록이 바뀌어 다시 그려져도 굴리던 위치를 건드리지 않는다.
  const shownRef = useRef(-1)
  const [active, setActive] = useState(0)

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const padding = Math.floor(visibleCount / 2) * itemHeight
  const height = visibleCount * itemHeight

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const current = options[selectedIndex]?.value ?? value
    if (shownRef.current === selectedIndex && committedRef.current === current) return
    const target = selectedIndex * itemHeight
    if (Math.abs(el.scrollTop - target) > 1) el.scrollTop = target
    shownRef.current = selectedIndex
    committedRef.current = current
    setActive(selectedIndex)
  }, [selectedIndex, itemHeight, options, value])

  const handleScroll = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      const el = containerRef.current
      if (!el || options.length === 0) return
      const next = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / itemHeight)))
      setActive(next)
      if (targetRef.current !== null) {
        if (next === targetRef.current) targetRef.current = null
        return
      }
      const nextValue = options[next].value
      shownRef.current = next
      if (nextValue !== committedRef.current) {
        committedRef.current = nextValue
        onChange(nextValue)
        if (soundEnabled) playTick()
      }
    })
  }, [itemHeight, onChange, options, soundEnabled])

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    }
  }, [])

  const selectIndex = (index: number) => {
    const el = containerRef.current
    if (!el) return
    if (Math.round(el.scrollTop / itemHeight) !== index) targetRef.current = index
    const nextValue = options[index].value
    shownRef.current = index
    if (nextValue !== committedRef.current) {
      committedRef.current = nextValue
      onChange(nextValue)
      if (soundEnabled) playTick()
    }
    el.scrollTo({ top: index * itemHeight, behavior: 'smooth' })
  }

  return (
    <div className={cn('relative select-none', className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 rounded-[14px] bg-sage-soft"
        style={{ top: padding, height: itemHeight }}
      />
      <div
        ref={containerRef}
        role="listbox"
        aria-label={ariaLabel}
        tabIndex={0}
        onScroll={handleScroll}
        onPointerDown={() => {
          targetRef.current = null
        }}
        onWheel={() => {
          targetRef.current = null
        }}
        className="no-scrollbar relative snap-y snap-mandatory overflow-y-auto overscroll-contain"
        style={{ height }}
      >
        <div aria-hidden="true" style={{ height: padding }} />
        {options.map((option, index) => {
          const isActive = index === active
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={isActive}
              tabIndex={-1}
              onClick={() => selectIndex(index)}
              className={cn(
                'flex w-full snap-center items-center justify-center px-2 text-center transition-[opacity,transform,color] duration-200',
                isActive ? 'text-[17px] font-semibold text-foreground' : 'text-[15px] text-muted-foreground',
              )}
              style={{ height: itemHeight }}
            >
              <span className="truncate">{option.label}</span>
            </button>
          )
        })}
        <div aria-hidden="true" style={{ height: padding }} />
      </div>
    </div>
  )
}
