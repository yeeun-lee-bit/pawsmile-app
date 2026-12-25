'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, Camera, HeartPulse, House, UserRound, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

interface Tab {
  href: string
  label: string
  icon: LucideIcon
  center?: boolean
}

const TABS: Tab[] = [
  { href: '/home', label: tr("홈"), icon: House },
  { href: '/records', label: tr("기록"), icon: CalendarDays },
  { href: '/capture', label: tr("촬영"), icon: Camera, center: true },
  { href: '/care', label: tr("케어"), icon: HeartPulse },
  { href: '/my', label: 'MY', icon: UserRound },
]

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label={tr("주요 메뉴")}
      className="safe-bottom relative z-30 shrink-0 border-t border-border/80 bg-card/95 pt-2 backdrop-blur-md"
    >
      
      <ul className="grid grid-cols-5 items-end px-1.5">
        
        {TABS.map((tab) => {
          const active = isActive(pathname, tab.href)
          const Icon = tab.icon

          if (tab.center) {
            return (
              <li key={tab.href} className="flex justify-center">
                
                <Link
                  href={tab.href}
                  aria-current={active ? 'page' : undefined}
                  aria-label={tr("구강 사진 촬영")}
                  className="group -mt-9 flex flex-col items-center gap-1 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  
                  <span
                    className={cn(
                      'grid size-[58px] place-items-center rounded-full border-[5px] border-card bg-forest text-cream shadow-[0_10px_22px_-8px_rgba(29,49,37,0.6)] transition-all duration-200 group-hover:-translate-y-0.5 group-active:scale-95',
                      active && 'bg-primary',
                    )}
                  >
                    
                    <Camera className="size-[22px]" strokeWidth={1.8} />
                  </span>
                  <span
                    className={cn(
                      'text-[11px] font-medium transition-colors',
                      active ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    
                    {tab.label}
                  </span>
                </Link>
              </li>
            )
          }

          return (
            <li key={tab.href}>
              
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center gap-1 rounded-xl py-1.5 outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              >
                
                <Icon
                  className={cn(
                    'size-[22px] transition-colors',
                    active ? 'text-primary' : 'text-muted-foreground',
                  )}
                  strokeWidth={active ? 2.1 : 1.7}
                />
                <span
                  className={cn(
                    'text-[11px] transition-colors',
                    active ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
                  )}
                >
                  
                  {tab.label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
