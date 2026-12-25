import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { PetAvatar } from './DogAvatar'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'

export function PetChip({ className }: { className?: string }) {
  const { activePet } = usePawsmile()
  const label = activePet?.name.trim() || (activePet ? '우리 아이' : '우리집')

  return (
    <Link
      href="/ourhome"
      aria-label={activePet ? `${label} 프로필 보기` : '우리집으로 이동'}
      className={cn(
        'pressable inline-flex min-h-11 min-w-0 max-w-full shrink items-center gap-2 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-2.5',
        className,
      )}
    >
      <PetAvatar pet={activePet} size="xs" decorative />
      <span className="min-w-0 max-w-[96px] truncate text-[12px] font-semibold text-foreground">{label}</span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
    </Link>
  )
}
