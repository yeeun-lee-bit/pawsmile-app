'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  ClipboardList,
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Stethoscope,
  Timer,
} from 'lucide-react'
import { GuestGuide } from '@/components/guest-guide'
import { NoPetState } from '@/components/shell/no-pet'
import { ScreenHeader, SectionTitle } from '@/components/ui/kit'
import {
  METHOD_LABEL,
  SEVERITY_LABEL,
  SYMPTOM_LABEL,
  TREATMENT_LABEL,
} from '@/lib/content'
import {
  weekdayName,
  dateKey,
  dayLabel,
  formatDuration,
  formatTime,
  monthLabel,
  todayKey,
} from '@/lib/dates'
import {
  getActivePet,
  petObservations,
  petPhotos,
  petTreatments,
} from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

const LINKS = [
  { href: '/records/health', icon: Activity, title: tr("건강 기록"), desc: tr("체중·체형·식사·음수·산책") },
  { href: '/records/vet-report', icon: ClipboardList, title: tr("수의사용 리포트"), desc: tr("기록을 모아 공유·인쇄") },
  { href: '/records/brush', icon: Timer, title: tr("일일 양치 기록"), desc: tr("타이머로 기록하고 최근 기록 보기") },
  { href: '/records/observations', icon: Eye, title: tr("구강 상태 관찰"), desc: tr("증상과 잇몸 변화 기록") },
  { href: '/records/treatments', icon: Stethoscope, title: tr("진료 및 스케일링"), desc: tr("검진 이력과 다음 예정일") },
  { href: '/records/report', icon: FileText, title: tr("건강관리 리포트"), desc: tr("이번 달 습관 리포트") },
]

const DOT_LEGEND = [
  { label: tr("양치"), className: 'bg-primary' },
  { label: tr("사진"), className: 'bg-apricot' },
  { label: tr("관찰"), className: 'bg-clay' },
  { label: tr("진료"), className: 'bg-forest' },
]

export default function RecordsPage() {
  const { state } = useApp()
  const pet = getActivePet(state)
  const now = new Date()
  const todayK = todayKey(now)
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() })
  const [selected, setSelected] = useState(todayK)

  if (!pet) return <GuestGuide />

  const photos = petPhotos(state, pet.id)
  const observations = petObservations(state, pet.id)
  const treatments = petTreatments(state, pet.id)

  const isCurrentMonth = cursor.year === now.getFullYear() && cursor.month === now.getMonth()
  const canGoNext = cursor.year < now.getFullYear() || (cursor.year === now.getFullYear() && cursor.month < now.getMonth())

  const shiftMonth = (delta: number) => {
    setCursor((c) => {
      const next = new Date(c.year, c.month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  const daysCount = new Date(cursor.year, cursor.month + 1, 0).getDate()
  const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay()
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysCount }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const keyOf = (day: number) => dateKey(new Date(cursor.year, cursor.month, day))
  const prefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-`

  const brushDays = new Set(
    state.brushing.filter((l) => l.petId === pet.id && l.date.startsWith(prefix)).map((l) => l.date),
  )
  const photoDays = new Set(photos.filter((p) => p.date.startsWith(prefix)).map((p) => p.date))
  const obsDays = new Set(observations.filter((o) => o.date.startsWith(prefix)).map((o) => o.date))
  const treatDays = new Set(treatments.filter((t) => t.date.startsWith(prefix)).map((t) => t.date))

  const selBrush = state.brushing.find((l) => l.petId === pet.id && l.date === selected)
  const selPhotos = photos.filter((p) => p.date === selected)
  const selObs = observations.filter((o) => o.date === selected)
  const selTreats = treatments.filter((t) => t.date === selected)
  const selectedIsFuture = selected > todayK
  const selectedEmpty =
    !selBrush && selPhotos.length === 0 && selObs.length === 0 && selTreats.length === 0

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("기록")} eyebrow="HEALTH CALENDAR" />

      <div className="px-5">
        
        <div className="rounded-[1.8rem] border border-border/80 bg-card p-4">
          
          <div className="flex items-center justify-between">
            
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label={tr("이전 달")}
              className="grid size-9 place-items-center rounded-full border border-border bg-background text-foreground transition hover:bg-muted active:scale-95"
            >
              
              <ChevronLeft className="size-4" />
            </button>
            <h2 className="text-[16px] font-bold tracking-tight tabular-nums">
              
              {monthLabel(cursor.year, cursor.month)}
            </h2>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              disabled={!canGoNext}
              aria-label={tr("다음 달")}
              className="grid size-9 place-items-center rounded-full border border-border bg-background text-foreground transition hover:bg-muted active:scale-95 disabled:pointer-events-none disabled:opacity-35"
            >
              
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 text-center">
            
            {[0, 1, 2, 3, 4, 5, 6].map(weekdayName).map((w, i) => (
              <span
                key={w}
                className={cn(
                  'pb-1.5 text-[11px] font-semibold',
                  i === 0 ? 'text-clay' : i === 6 ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                
                {w}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            
            {cells.map((day, index) => {
              if (day === null) return <span key={`empty-${index}`} className="h-[50px]" aria-hidden="true" />
              const key = keyOf(day)
              const isToday = key === todayK
              const isSelected = key === selected
              const isFuture = key > todayK
              const brushed = brushDays.has(key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-pressed={isSelected}
                  aria-label={tr("{0}월 {1}일{2}", [cursor.month + 1, day, brushed ? tr(", 양치 완료") : ''])}
                  className={cn(
                    'relative flex h-[50px] flex-col items-center justify-center rounded-xl border text-[13px] transition outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                    isSelected
                      ? 'border-forest/35 bg-background shadow-sm'
                      : 'border-transparent hover:bg-background',
                  )}
                >
                  
                  <span
                    className={cn(
                      'grid size-7 place-items-center rounded-full font-semibold tabular-nums transition-colors',
                      brushed
                        ? 'bg-primary text-primary-foreground'
                        : isFuture
                          ? 'text-muted-foreground/45'
                          : 'text-foreground',
                      isToday && !brushed && 'ring-2 ring-primary/55',
                      isToday && brushed && 'ring-2 ring-primary/25 ring-offset-2 ring-offset-background',
                    )}
                  >
                    
                    {day}
                  </span>
                  <span className="mt-0.5 flex h-1.5 items-center gap-[3px]" aria-hidden="true">
                    
                    {photoDays.has(key) && <span className="size-1.5 rounded-full bg-apricot" />}
                    {obsDays.has(key) && <span className="size-1.5 rounded-full bg-clay" />}
                    {treatDays.has(key) && <span className="size-1.5 rounded-full bg-forest" />}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-center gap-4 border-t border-border/60 pt-3">
            
            {DOT_LEGEND.map((item) => (
              <span key={item.label} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                
                <span className={cn('size-2 rounded-full', item.className)} aria-hidden="true" />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {brushDays.size + photoDays.size + obsDays.size + treatDays.size === 0 && (
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-muted-foreground">
            
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {isCurrentMonth
              ? tr("이번 달에는 아직 기록이 없어요. 오늘의 양치를 시작해 보세요.")
              : tr("이 달에는 기록이 없어요.")}
          </p>
        )}

        {/* Selected day detail */}
        <div className="mt-4 rounded-[1.7rem] border border-border/80 bg-card p-4" aria-live="polite">
          
          <div className="flex items-center justify-between gap-2">
            
            <h3 className="text-[14.5px] font-bold tracking-tight">{dayLabel(selected)}</h3>
            {selected === todayK && (
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-sage-700">
                {tr("오늘")}</span>
            )}
          </div>

          {selectedIsFuture ? (
            <p className="mt-3 text-[12.5px] text-muted-foreground">{tr("아직 오지 않은 날이에요.")}</p>
          ) : (
            <div className="mt-3 space-y-3">
              
              {selBrush ? (
                <div className="flex items-center gap-3">
                  
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    
                    <Check className="size-4" strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    
                    <p className="text-[13px] font-semibold">{tr("양치 완료")}</p>
                    <p className="text-[11.5px] text-muted-foreground">
                      
                      {formatTime(selBrush.completedAt)} · {formatDuration(selBrush.durationSec)} ·{' '}
                      {METHOD_LABEL[selBrush.method]}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  
                  <p className="text-[12.5px] text-muted-foreground">{tr("양치 기록이 없어요.")}</p>
                  {selected === todayK && (
                    <Link
                      href="/records/brush#timer"
                      className="rounded-full bg-primary px-3.5 py-1.5 text-[12px] font-semibold text-primary-foreground"
                    >
                      {tr("양치 시작")}</Link>
                  )}
                </div>
              )}

              {selPhotos.length > 0 && (
                <div>
                  
                  <p className="text-[11.5px] font-semibold text-muted-foreground">{tr("구강 사진 {0}장", [selPhotos.length])}</p>
                  <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
                    
                    {selPhotos.map((photo) => (
                      <Link
                        key={photo.id}
                        href="/capture"
                        className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border"
                        aria-label={tr("구강 사진 앨범에서 보기")}
                      >
                        
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.src} alt="" className="size-full object-cover" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {selObs.map((obs) => (
                <div key={obs.id} className="rounded-2xl bg-background p-3">
                  
                  <div className="flex items-center gap-1.5">
                    
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10.5px] font-semibold',
                        obs.severity === 'high'
                          ? 'bg-clay-soft text-clay'
                          : obs.severity === 'mid'
                            ? 'bg-apricot-soft text-accent-foreground'
                            : 'bg-secondary text-sage-700',
                      )}
                    >{tr("관찰 · 심각도 {0}", [SEVERITY_LABEL[obs.severity]])}</span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] font-semibold">
                    
                    {obs.symptoms.map((s) => SYMPTOM_LABEL[s] ?? s).join(', ')}
                  </p>
                  {obs.memo && (
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{obs.memo}</p>
                  )}
                </div>
              ))}

              {selTreats.map((treat) => (
                <div key={treat.id} className="rounded-2xl bg-background p-3">
                  
                  <p className="text-[12.5px] font-semibold">
                    
                    {TREATMENT_LABEL[treat.type]} · {treat.clinic}
                  </p>
                  {treat.memo && (
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{treat.memo}</p>
                  )}
                </div>
              ))}

              {selectedEmpty && selected !== todayK && (
                <p className="text-[12.5px] text-muted-foreground">{tr("이 날의 기록이 없어요.")}</p>
              )}

              {selected === todayK && !selPhotos.length && (
                <Link
                  href="/capture"
                  className="flex items-center justify-between rounded-2xl border border-dashed border-border px-3.5 py-2.5 text-[12.5px] font-semibold text-primary transition hover:bg-background"
                >
                  
                  <span className="inline-flex items-center gap-2">
                    
                    <Camera className="size-4" aria-hidden="true" />{tr("오늘 구강 사진 남기기")}</span>
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 px-5">
        
        <SectionTitle title={tr("기록 모아보기")} eyebrow="ALL RECORDS" />
        <ul className="divide-y divide-border/60 overflow-hidden rounded-[1.7rem] border border-border/80 bg-card">
          
          {LINKS.map((link) => (
            <li key={link.href}>
              
              <Link
                href={link.href}
                className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-background/70"
              >
                
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                  
                  <link.icon className="size-[18px]" aria-hidden="true" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  
                  <span className="block text-[14px] font-bold tracking-tight">{link.title}</span>
                  <span className="mt-0.5 block text-[12px] text-muted-foreground">{link.desc}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
