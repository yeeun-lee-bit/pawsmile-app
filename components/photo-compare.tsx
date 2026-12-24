'use client'

import { useState } from 'react'
import { ChevronsLeftRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

interface ComparePhoto {
  src: string
  label: string
  alt: string
}

export function PhotoCompare({
  before,
  after,
  className,
  ratio = 'aspect-[4/3]',
}: {
  before: ComparePhoto
  after: ComparePhoto
  className?: string
  ratio?: string
}) {
  const [position, setPosition] = useState(50)

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[1.4rem] bg-muted select-none',
        ratio,
        className,
      )}
    >
      
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={after.src}
        alt={after.alt}
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        aria-hidden="true"
      >
        
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before.src} alt="" draggable={false} className="size-full object-cover" />
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-cream/90 shadow-[0_0_12px_rgba(29,49,37,0.45)]"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cream text-forest shadow-lg"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        
        <ChevronsLeftRight className="size-4" />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-forest/75 px-2.5 py-1 text-[11px] font-medium text-cream backdrop-blur-sm">
        
        {before.label}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-medium text-forest backdrop-blur-sm">
        
        {after.label}
      </span>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={tr("{0} 사진과 {1} 사진 비교", [before.label, after.label])}
        className="peer absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[1.4rem] peer-focus-visible:ring-4 peer-focus-visible:ring-primary/60"
      />
    </div>
  )
}
