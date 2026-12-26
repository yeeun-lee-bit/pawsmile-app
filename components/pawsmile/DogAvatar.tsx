import { PawPrint } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CharacterColor, Pet, PetPhoto } from '@/lib/pawsmile/types'

export const CHARACTER_COLORS: { id: CharacterColor; label: string }[] = [
  { id: 'oat', label: '오트' },
  { id: 'sage', label: '세이지' },
  { id: 'apricot', label: '살구' },
  { id: 'milk', label: '밀크' },
  { id: 'cocoa', label: '코코아' },
]

const PALETTE: Record<
  CharacterColor,
  { bg: string; head: string; ear: string; muzzle: string; patch: string }
> = {
  oat: { bg: '#F0E5D3', head: '#E6CFAE', ear: '#C7A477', muzzle: '#FCF5EA', patch: '#D8B98F' },
  sage: { bg: '#E3ECDF', head: '#C6D7BF', ear: '#94AE8E', muzzle: '#F8F9F3', patch: '#AFC5A8' },
  apricot: { bg: '#F8E5D5', head: '#F0C6A1', ear: '#D29A6D', muzzle: '#FDF4EB', patch: '#E3B48C' },
  milk: { bg: '#EFEAE2', head: '#E2D8CA', ear: '#BFB19F', muzzle: '#FCF9F4', patch: '#D2C5B5' },
  cocoa: { bg: '#E9DFD3', head: '#BD9878', ear: '#8C6A50', muzzle: '#F7EBDE', patch: '#A88263' },
}

export function characterLabel(color: CharacterColor): string {
  return CHARACTER_COLORS.find((item) => item.id === color)?.label ?? '오트'
}

export function DogCharacterSvg({ color, className }: { color: CharacterColor; className?: string }) {
  const palette = PALETTE[color]
  return (
    <svg viewBox="0 0 120 120" className={cn('h-full w-full', className)} aria-hidden="true">
      <rect width="120" height="120" fill={palette.bg} />
      <ellipse cx="24" cy="53" rx="15" ry="26" fill={palette.ear} transform="rotate(-18 24 53)" />
      <ellipse cx="96" cy="53" rx="15" ry="26" fill={palette.ear} transform="rotate(18 96 53)" />
      <ellipse cx="60" cy="62" rx="36" ry="33" fill={palette.head} />
      <ellipse cx="45" cy="49" rx="14" ry="12" fill={palette.patch} opacity="0.55" />
      <ellipse cx="75" cy="50" rx="11" ry="9" fill={palette.patch} opacity="0.35" />
      <ellipse cx="60" cy="79" rx="21" ry="15" fill={palette.muzzle} />
      <circle cx="46" cy="61" r="4.6" fill="#3B2F26" />
      <circle cx="74" cy="61" r="4.6" fill="#3B2F26" />
      <circle cx="47.5" cy="59.5" r="1.5" fill="#FFFFFF" />
      <circle cx="75.5" cy="59.5" r="1.5" fill="#FFFFFF" />
      <ellipse cx="60" cy="71.5" rx="6.4" ry="4.6" fill="#3B2F26" />
      <ellipse cx="58.2" cy="70.1" rx="1.8" ry="1.1" fill="#FFFFFF" opacity="0.5" />
      <path
        d="M60 76.2c0 4-3.2 6.2-6.6 5.4M60 76.2c0 4 3.2 6.2 6.6 5.4"
        fill="none"
        stroke="#3B2F26"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M55.3 82.4c2.5 5.6 7 5.6 9.4 0" fill="#E9B2A2" />
      <ellipse cx="35" cy="74" rx="6" ry="4" fill="#E7A98F" opacity="0.32" />
      <ellipse cx="85" cy="74" rx="6" ry="4" fill="#E7A98F" opacity="0.32" />
    </svg>
  )
}

export function DogAvatar({
  color,
  className,
  label,
}: {
  color: CharacterColor
  className?: string
  label?: string
}) {
  const palette = PALETTE[color]
  const accessibilityProps = label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const)
  return (
    <span
      className={cn('block overflow-hidden rounded-full', className)}
      style={{ backgroundColor: palette.bg }}
      {...accessibilityProps}
    >
      <DogCharacterSvg color={color} />
    </span>
  )
}

const AVATAR_SIZE: Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', string> = {
  xs: 'h-9 w-9',
  sm: 'h-11 w-11',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
  xl: 'h-28 w-28',
}

function renderPhoto(photo: PetPhoto, name: string, decorative: boolean) {
  if (photo.kind === 'image') {
    return (
      <img
        src={photo.dataUrl}
        alt={decorative ? '' : `${name || '우리 아이'} 프로필 사진`}
        className="h-full w-full object-cover object-[center_22%]"
      />
    )
  }
  return <DogCharacterSvg color={photo.color} />
}

export function PetAvatar({
  pet,
  size = 'md',
  className,
  decorative = false,
}: {
  pet: Pet | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  decorative?: boolean
}) {
  const name = pet?.name || '우리 아이'
  if (pet?.photo) {
    return (
      <span
        className={cn(
          'block shrink-0 overflow-hidden rounded-full bg-oat-soft ring-1 ring-line/70',
          AVATAR_SIZE[size],
          className,
        )}
      >
        {renderPhoto(pet.photo, name, decorative)}
      </span>
    )
  }
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-sage-soft text-primary ring-1 ring-line/60',
        AVATAR_SIZE[size],
        className,
      )}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `${name} 기본 프로필` })}
    >
      <PawPrint className="h-[45%] w-[45%]" strokeWidth={1.9} />
    </span>
  )
}
