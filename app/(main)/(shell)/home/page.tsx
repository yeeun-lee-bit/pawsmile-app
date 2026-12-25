'use client'

import Link from 'next/link'
import {
  Bell,
  CalendarDays,
  ClipboardList,
  Camera,
  Check,
  ChevronRight,
  Eye,
  Flame,
  PawPrint,
  Plus,
  Sparkles,
  Timer,
} from 'lucide-react'
import { PhotoCompare } from '@/components/photo-compare'
import { EmptyState, PetAvatar, SectionTitle } from '@/components/ui/kit'
import {
  METHOD_LABEL,
  TREATMENT_LABEL,
  recommendArticles,
} from '@/lib/content'
import {
  dayLabel,
  weekdayName,
  ageLabel,
  ddayLabel,
  daysBetweenKeys,
  formatDuration,
  formatTime,
  fullDateLabel,
  getStage,
  parseKey,
  relativeDayLabel,
  stageLabel,
  todayKey,
} from '@/lib/dates'
import {
  bestStreak,
  brushedOn,
  completionRate,
  currentStreak,
  getActivePet,
  habitRange,
  nextSchedule,
  petObservations,
  petPhotos,
} from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'

export default function HomePage() {
  const { state, actions } = useApp()
  const pet = getActivePet(state)
  const todayK = todayKey()

  if (!pet) {
    return <div className="safe-top space-y-6 bg-white px-5 pb-8 text-[#24372c]">
      <header className="flex items-center justify-between"><span className="text-2xl font-bold tracking-tight text-forest">pawsmile.</span><div className="flex gap-4"><Link href="/my/notifications" aria-label="알림"><Bell className="size-6"/></Link><Link href="/my" aria-label="설정"><PawPrint className="size-6"/></Link></div></header>
      <Link href="/onboarding" className="flex items-center gap-3"><span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eef3ed]"><img src="/images/pet-miru.png" alt="" className="size-full object-cover"/></span><span className="flex-1"><strong className="block text-base">{tr("우리 아이의 건강한 일상")}</strong><span className="text-sm text-muted-foreground">{tr("반려견 프로필 추가하기")}</span></span><Plus className="size-6"/></Link>
      <Link href="/records/brush" className="relative flex min-h-36 items-center overflow-hidden rounded-2xl bg-[#eaf2eb] p-4"><div className="relative z-10 w-[65%]"><p className="text-xs font-bold text-forest">DAILY CARE</p><h1 className="mt-2 text-xl font-bold leading-snug">{tr("오늘도 건강한 미소!")}</h1><p className="mt-1 text-sm">{tr("하루 2분, 양치 습관 만들기")}</p><span className="mt-3 inline-flex items-center text-sm font-bold text-forest">{tr("양치 시작하기")}<ChevronRight className="size-4"/></span></div><img src="/images/pet-miru.png" alt="" className="absolute right-0 top-0 h-full w-[35%] object-cover"/></Link>
      <section><div className="grid grid-cols-4 gap-x-1 gap-y-5">{[
      {icon:Timer,title:tr("양치"),href:"/records/brush"},
      {icon:Camera,title:tr("구강 사진"),href:"/capture"},
      {icon:ClipboardList,title:tr("건강 기록"),href:"/records"},
      {icon:CalendarDays,title:tr("병원 찾기"),href:"/assistant#hospitals"},
      {icon:Sparkles,title:tr("AI 상담"),href:"/assistant"},
      {icon:PawPrint,title:tr("건강관리"),href:"/care"},
      {icon:Eye,title:tr("눈 건강"),href:"https://map.naver.com/p/search/"+encodeURIComponent("동물병원 안과 백내장")},
      {icon:Check,title:tr("케어 가이드"),href:"/care/learn"},
      ].map(item=><Link key={item.title} href={item.href} className="flex min-w-0 flex-col items-center gap-2 text-center"><span className="grid size-12 place-items-center rounded-2xl bg-[#f1f5f1] text-forest"><item.icon className="size-6" strokeWidth={1.7}/></span><span className="text-xs font-semibold leading-snug">{item.title}</span></Link>)}</div></section>
      <section className="border-t pt-5"><h2 className="mb-3 text-lg font-bold">{tr("우리 아이 건강 주치의 찾기")}</h2><div className="grid grid-cols-3 gap-2">{["치과·구강","노령견","안과·백내장"].map(name=><a key={name} href={"https://map.naver.com/p/search/"+encodeURIComponent("동물병원 "+name)} target="_blank" rel="noopener noreferrer" className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl bg-[#f5f7f5] p-2 text-center text-xs font-semibold"><CalendarDays className="size-5 text-forest"/>{tr(name)}</a>)}</div></section>
      <section><h2 className="mb-3 text-lg font-bold">{tr("오늘의 건강 이야기")}</h2><Link href="/care/learn" className="flex items-center gap-3 rounded-xl border p-3"><img src="/images/pet-miru.png" alt="" className="size-16 rounded-lg object-cover"/><span className="flex-1"><strong className="block text-sm">{tr("반려견 양치, 언제부터 시작할까요?")}</strong><span className="text-xs text-muted-foreground">{tr("구강 건강 가이드")}</span></span><ChevronRight className="size-4"/></Link></section>
    </div>
  }

  const todayLog = brushedOn(state, pet.id, todayK)
  const streak = currentStreak(state, pet.id, todayK)
  const best = bestStreak(state, pet.id)
  const habit7 = habitRange(state, pet.id, 7, todayK)
  const habit30 = habitRange(state, pet.id, 30, todayK)
  const rate30 = completionRate(state, pet.id, 30, todayK)

  const photos = petPhotos(state, pet.id)
  const latestPhoto = photos[0]
  const oldestPhoto = photos[photos.length - 1]
  const latestObs = petObservations(state, pet.id)[0]

  const photoGap = latestPhoto ? daysBetweenKeys(latestPhoto.date, todayK) : null
  const obsGap = latestObs ? daysBetweenKeys(latestObs.date, todayK) : null
  const photoDone = photoGap !== null && photoGap <= 6
  const obsDone = obsGap !== null && obsGap <= 6

  const next = nextSchedule(state, pet.id, todayK)
  const stage = getStage(pet.birthDate)
  const articles = recommendArticles(stage, pet.concerns, 3)

  const missions = [
    {
      key: 'brush',
      icon: Timer,
      title: tr("2분 양치"),
      caption: todayLog
        ? tr("{0} 완료 · {1}", [formatTime(todayLog.completedAt), formatDuration(todayLog.durationSec)])
        : tr("오늘의 양치는 아직이에요"),
      done: Boolean(todayLog),
      href: '/records/brush',
      action: todayLog ? tr("기록") : tr("시작"),
    },
    {
      key: 'photo',
      icon: Camera,
      title: tr("구강 사진"),
      caption: latestPhoto
        ? photoDone
          ? tr("{0} 촬영했어요", [relativeDayLabel(latestPhoto.date)])
          : tr("마지막 촬영은 {0}", [relativeDayLabel(latestPhoto.date)])
        : tr("아직 찍은 사진이 없어요"),
      done: photoDone,
      href: '/capture',
      action: photoDone ? tr("보기") : tr("촬영"),
    },
    {
      key: 'observe',
      icon: Eye,
      title: tr("잇몸 상태 관찰"),
      caption: latestObs
        ? obsDone
          ? tr("{0} 기록했어요", [relativeDayLabel(latestObs.date)])
          : tr("마지막 기록은 {0}", [relativeDayLabel(latestObs.date)])
        : tr("아직 관찰 기록이 없어요"),
      done: obsDone,
      href: '/records/observations',
      action: obsDone ? tr("보기") : tr("기록"),
    },
  ]
  const missionDone = missions.filter((m) => m.done).length

  const canCompare = photos.length >= 2 && oldestPhoto && latestPhoto
  const scoreDelta =
    canCompare && typeof latestPhoto.score === 'number' && typeof oldestPhoto.score === 'number'
      ? latestPhoto.score - oldestPhoto.score
      : null

  return (
    <div className="anim-rise pb-8">
      
      <header className="safe-top flex items-start justify-between gap-3 px-5 pb-1">
        
        <div>
          
          <p className="text-[11px] font-semibold tracking-[0.14em] text-sage-500">
            
            {fullDateLabel(new Date())}
          </p>
          <h1 className="mt-1 text-[22px] font-bold leading-tight tracking-tight">{tr("안녕하세요, {0}님", [state.guardianName])}</h1>
        </div>
        <Link
          href="/my/notifications"
          aria-label={tr("알림 설정 열기")}
          className="relative grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted active:scale-95"
        >
          
          <Bell className="size-[18px]" strokeWidth={1.8} />
          {state.settings.brushingReminder && (
            <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-apricot ring-2 ring-card" />
          )}
        </Link>
      </header>

      <div className="no-scrollbar mt-2 flex items-center gap-2 overflow-x-auto px-5 pb-1">
        
        {state.pets.map((p) => {
          const active = p.id === pet.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => actions.setActivePet(p.id)}
              aria-pressed={active}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-[13px] font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                active
                  ? 'border-forest bg-forest text-cream shadow-sm'
                  : 'border-border bg-card text-foreground hover:border-sage-300',
              )}
            >
              
              <PetAvatar pet={p} size="xs" className="ring-0" />
              {p.name}
            </button>
          )
        })}
        <Link
          href="/my/pets"
          aria-label={tr("반려견 관리")}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-input text-muted-foreground transition hover:border-primary hover:text-primary"
        >
          
          <Plus className="size-4" />
        </Link>
      </div>

      <section className="px-5 pt-4" aria-label="빠른 메뉴">
        <h2 className="mb-3 text-xl font-bold">{tr("구강관리")}</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            {icon:Timer,title:tr("2분 양치"),desc:todayLog ? tr("완료") : tr("시작"),href:"/records/brush",tone:"bg-[#e2eddf] text-[#25452c]"},
            {icon:Camera,title:tr("구강 사진"),desc:tr("촬영"),href:"/capture",tone:"bg-[#f4e4d5] text-[#704321]"},
            {icon:ClipboardList,title:tr("잇몸 상태 관찰"),desc:tr("기록"),href:"/records/observations",tone:"bg-[#e3eaf5] text-[#344c75]"},
            {icon:CalendarDays,title:tr("진료 이력"),desc:tr("일정 추가"),href:"/records/treatments",tone:"bg-[#eee4f2] text-[#684775]"},
          ].map(item => <Link key={item.href} href={item.href} className={cn("relative flex min-h-[108px] flex-col items-start justify-between rounded-2xl p-4",item.tone)}><item.icon className="size-7" aria-hidden="true"/><span><span className="block text-[16px] font-bold">{item.title}</span><span className="text-[13px]">{item.desc}</span></span><ChevronRight className="absolute right-3 top-4 size-4"/></Link>)}
        </div>
        <Link href="/assistant" className="mt-4 flex min-h-20 items-center gap-3 rounded-2xl bg-forest p-4 text-cream"><Sparkles className="size-8 shrink-0"/><span className="flex-1"><strong className="block text-lg">{tr("AI 건강 비서")}</strong><span className="text-sm">{tr("건강 질문 · 구강 사진 상담")}</span></span><ChevronRight className="size-5"/></Link><div className="mt-4 rounded-2xl bg-forest p-4 text-cream">
          <div className="flex items-center gap-2"><Sparkles className="size-5"/><h2 className="font-bold">{tr("맞춤 케어 플래너")}</h2></div>
          <p className="mt-2 text-[14px]">{pet.name} · {missionDone}/{missions.length} {tr("완료")}</p>
          <p className="mt-1 text-[14px]">{missions.find(m=>!m.done)?.caption ?? tr("오늘의 양치를 마쳤어요")}</p>
          <Link href={missions.find(m=>!m.done)?.href ?? "/care"} className="mt-3 flex min-h-12 items-center justify-center rounded-xl bg-cream font-bold text-forest">{missions.find(m=>!m.done)?.title ?? tr("전체보기")}<ChevronRight className="size-4"/></Link>
          <Link href="/records/vet-report" className="mt-2 flex min-h-11 items-center justify-center rounded-xl border border-cream/40 text-sm font-semibold">{tr("진료 기록 리포트")}</Link>
        </div>
      </section>
      {/* Hero: pet + today's brushing mission + streak */}
      <section className="px-5 pt-3" aria-label={tr("오늘의 미션")}>
        
        <div className="overflow-hidden rounded-[2rem] bg-forest text-cream shadow-[0_26px_44px_-30px_rgba(29,49,37,0.75)]">
          
          <div className="relative h-[164px]">
            
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pet.avatar}
              alt={tr("{0} 프로필 사진", [pet.name])}
              className="absolute inset-0 size-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-forest via-forest/30 to-forest/10"
            />
            <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
              
              <span className="rounded-full bg-cream/92 px-3 py-1.5 text-[11.5px] font-semibold text-forest backdrop-blur-sm">
                
                {pet.breed} · {ageLabel(pet.birthDate)}
              </span>
              <span className="rounded-full bg-forest/50 px-3 py-1.5 text-[11.5px] font-medium text-cream ring-1 ring-cream/20 backdrop-blur-sm">
                
                {stageLabel(stage)}
              </span>
            </div>
            <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
              
              <div className="min-w-0">
                
                <p className="text-[10.5px] font-medium tracking-[0.2em] text-cream/70">
                  
                  {tr("오늘의 반려견")}
                </p>
                <p className="mt-0.5 text-[32px] font-bold leading-none tracking-tight">
                  
                  {pet.name}
                </p>
              </div>
              <div className="shrink-0 rounded-2xl bg-cream/12 px-3.5 py-2.5 text-right ring-1 ring-cream/15 backdrop-blur-md">
                
                <p className="flex items-center justify-end gap-1 text-[11px] text-cream/75">
                  
                  <Flame className="size-3.5 text-apricot" aria-hidden="true" />{tr("연속 양치")}</p>
                <p className="mt-0.5 font-serif text-[24px] leading-none tabular-nums">
                  
                  {streak}
                  <span className="ml-0.5 font-sans text-[12px] font-medium text-cream/75">{tr("일")}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-cream/10 p-5">
            
            {todayLog ? (
              <>
                
                <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
                  {tr("오늘의 미션 · 완료")}</p>
                <div className="mt-2.5 flex items-center gap-3">
                  
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sage-400/25 text-cream ring-1 ring-sage-300/30">
                    
                    <Check className="size-5" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    
                    <p className="text-[17px] font-bold leading-tight">{tr("오늘의 양치를 마쳤어요")}</p>
                    <p className="mt-0.5 text-[12.5px] text-cream/70">
                      
                      {formatTime(todayLog.completedAt)} · {formatDuration(todayLog.durationSec)} ·{' '}
                      {METHOD_LABEL[todayLog.method]}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  
                  <Link
                    href="/records/brush"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-cream/25 text-[13.5px] font-semibold text-cream transition hover:bg-cream/10"
                  >
                    {tr("양치 기록 보기")}</Link>
                  <Link
                    href="/capture"
                    className="inline-flex h-11 items-center justify-center rounded-full bg-cream text-[13.5px] font-bold text-forest transition hover:bg-white"
                  >
                    {tr("구강 사진 남기기")}</Link>
                </div>
              </>
            ) : (
              <>
                
                <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">
                  {tr("오늘의 미션")}</p>
                <p className="mt-2 text-[18px] font-bold leading-snug tracking-tight">
                  {tr("오늘의 양치는 아직이에요")}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-cream/70">{tr("2분 양치로 구강 건강을 지켜주세요.{0}", [state.settings.brushingReminder
                    ? tr(" 양치 시간은 매일 {0}이에요.", [state.settings.brushingTime])
                    : ''])}</p>
                <Link
                  href="/records/brush#timer"
                  className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-cream text-[15px] font-bold text-forest transition hover:bg-white active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cream/25"
                >
                  
                  <Timer className="size-[18px]" aria-hidden="true" />{tr("양치 시작하기")}</Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Today's care checklist */}
      <section className="px-5 pt-4" aria-label={tr("오늘의 구강관리")}>
        
        <div className="rounded-[1.7rem] border border-border/80 bg-card p-4">
          
          <div className="flex items-center justify-between gap-3">
            
            <h2 className="text-[15px] font-bold tracking-tight">{tr("오늘의 구강관리")}</h2>
            <span className="text-[12px] font-semibold text-primary tabular-nums">{tr("{0} / {1} 완료", [missionDone, missions.length])}</span>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
            
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${(missionDone / missions.length) * 100}%` }}
            />
          </div>
          <div className="mt-1 divide-y divide-border/60">
            
            {missions.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="flex items-center gap-3 py-2.5 outline-none transition first:pt-3 focus-visible:rounded-xl focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                
                <span
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-full transition-colors',
                    item.done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}
                >
                  
                  {item.done ? (
                    <Check className="size-4" strokeWidth={2.4} aria-hidden="true" />
                  ) : (
                    <item.icon className="size-4" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  
                  <span className="block text-[13.5px] font-semibold leading-snug">{item.title}</span>
                  <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                    
                    {item.caption}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold text-primary">
                  
                  {item.action}
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Habit: 7 days + 30 days */}
      <section className="px-5 pt-6" aria-label={tr("양치 습관 기록")}>
        
        <SectionTitle
          title={tr("양치 습관")}
          eyebrow="HABIT TRACKER"
          actionLabel={tr("전체 기록")}
          actionHref="/records/brush"
        />
        <div className="rounded-[1.7rem] border border-border/80 bg-card p-4">
          
          <ul className="grid grid-cols-7 gap-1.5" aria-label={tr("최근 7일 양치 기록")}>
            
            {habit7.map((day) => {
              const d = parseKey(day.key)
              return (
                <li key={day.key} className="flex flex-col items-center gap-1.5">
                  
                  <span
                    className={cn(
                      'text-[11px] font-medium',
                      day.isToday ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    
                    {weekdayName(d.getDay())}
                  </span>
                  <span
                    title={`${day.key} ${day.done ? tr("양치 완료") : tr("기록 없음")}`}
                    className={cn(
                      'grid size-9 place-items-center rounded-full border text-[12px] font-semibold transition-colors',
                      day.done
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-muted-foreground',
                      day.isToday && !day.done && 'border-primary border-dashed text-primary',
                      day.isToday && day.done && 'ring-2 ring-primary/25 ring-offset-2 ring-offset-card',
                    )}
                  >
                    
                    {day.done ? (
                      <Check className="size-4" strokeWidth={2.4} aria-hidden="true" />
                    ) : (
                      <span aria-hidden="true">{d.getDate()}</span>
                    )}
                    <span className="sr-only">
                      
                      {day.key} {day.done ? tr("양치 완료") : tr("기록 없음")}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="mt-4 border-t border-border/60 pt-4">
            
            <div className="flex items-center justify-between">
              
              <p className="text-[12.5px] font-semibold text-foreground">{tr("최근 30일")}</p>
              <p className="text-[12px] text-muted-foreground tabular-nums">
                
                <span className="font-semibold text-foreground">{tr("{0}일", [rate30.done])}</span>{' '}{tr("완료 ·")}{' '}
                {rate30.pct}%
              </p>
            </div>
            <div
              className="mt-3 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5"
              role="list"
              aria-label={tr("최근 30일 양치 기록")}
            >
              
              {habit30.map((day) => (
                <span
                  key={day.key}
                  role="listitem"
                  title={`${day.key} ${day.done ? tr("양치 완료") : tr("기록 없음")}`}
                  className={cn(
                    'h-5 rounded-[6px] transition-colors',
                    day.done
                      ? 'bg-sage-500'
                      : day.isToday
                        ? 'border-2 border-dashed border-primary bg-card'
                        : 'bg-muted',
                  )}
                >
                  
                  <span className="sr-only">
                    
                    {day.key} {day.done ? tr("완료") : tr("기록 없음")}
                  </span>
                </span>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
              
              <Sparkles className="size-3.5 text-sage-500" aria-hidden="true" />{tr("최고 연속 기록은")}{' '}{best}{tr("일이에요.")}{' '}{streak >= 5 ? tr("지금 페이스라면 곧 넘어설 수 있어요.") : tr("오늘 한 번 더 이어가 볼까요?")}
            </p>
          </div>
        </div>
      </section>

      {/* Photo comparison */}
      <section className="px-5 pt-6" aria-label={tr("구강 사진 비교")}>
        
        <SectionTitle
          title={tr("{0}의 구강 사진 비교", [pet.name])}
          eyebrow="PHOTO COMPARE"
          actionLabel={tr("앨범")}
          actionHref="/capture"
        />
        {canCompare ? (
          <div className="rounded-[1.7rem] border border-border/80 bg-card p-3">
            
            <PhotoCompare
              before={{
                src: oldestPhoto.src,
                label: relativeDayLabel(oldestPhoto.date),
                alt: tr("{0} 구강 사진", [oldestPhoto.date]),
              }}
              after={{
                src: latestPhoto.src,
                label: relativeDayLabel(latestPhoto.date),
                alt: tr("{0} 구강 사진", [latestPhoto.date]),
              }}
              ratio="aspect-[16/10]"
            />
            <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-3">
              
              <p className="text-[13px] font-semibold leading-snug text-foreground">
                
                {scoreDelta !== null
                  ? scoreDelta > 0
                    ? tr("구강 상태가 {0}점 좋아졌어요", [scoreDelta])
                    : scoreDelta < 0
                      ? tr("구강 상태가 {0}점 낮아졌어요", [Math.abs(scoreDelta)])
                      : tr("구강 상태가 유지되고 있어요")
                  : tr("두 시점의 변화를 비교해 보세요")}
              </p>
              {scoreDelta !== null && (
                <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-[11.5px] font-semibold text-sage-700 tabular-nums">{tr("{0}{1}점", [scoreDelta > 0 ? '+' : '', scoreDelta])}</span>
              )}
            </div>
            <p className="px-2 text-[11.5px] leading-relaxed text-muted-foreground">
              {tr("사진 속 하얀 선을 좌우로 움직여 두 시점을 비교해 보세요.")}</p>
          </div>
        ) : (
          <EmptyState
            icon={Camera}
            title={tr("아직 비교할 사진이 없어요")}
            description={tr("같은 각도로 구강 사진을 두 장 이상 남기면 이곳에서 변화를 나란히 볼 수 있어요.")}
            action={
              <Link
                href="/capture"
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[13.5px] font-semibold text-primary-foreground transition hover:bg-sage-700"
              >
                {tr("첫 구강 사진 남기기")}</Link>
            }
          />
        )}
      </section>

      {/* Next schedule */}
      <section className="px-5 pt-6" aria-label={tr("다음 진료 및 관리 일정")}>
        
        <SectionTitle
          title={tr("다음 진료 및 관리 일정")}
          eyebrow="UP NEXT"
          actionLabel={tr("진료 이력")}
          actionHref="/records/treatments"
        />
        {next && next.nextDate ? (
          <Link
            href="/records/treatments"
            className="flex items-center gap-3.5 rounded-[1.7rem] bg-secondary p-4 transition hover:bg-sage-100"
          >
            
            <span className="grid h-14 w-[72px] shrink-0 place-items-center rounded-2xl bg-card">
              
              <span className="text-[9.5px] font-semibold tracking-[0.18em] text-sage-500">NEXT</span>
              <span className="font-serif text-[21px] leading-tight text-forest tabular-nums">
                
                {ddayLabel(next.nextDate)}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              
              <span className="block text-[14.5px] font-bold leading-snug">
                
                {TREATMENT_LABEL[next.type]} · {next.clinic}
              </span>
              <span className="mt-0.5 block text-[12.5px] text-muted-foreground">{tr("{0} · {1}일 남았어요", [dayLabel(next.nextDate), daysBetweenKeys(todayK, next.nextDate)])}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-[1.7rem] border border-border/80 bg-card p-4">
            
            <div>
              
              <p className="text-[13.5px] font-bold">{tr("예정된 일정이 없어요")}</p>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                {tr("다음 검진 예정일을 등록해 두면 놓치지 않아요.")}</p>
            </div>
            <Link
              href="/records/treatments"
              className="shrink-0 rounded-full border border-border px-3.5 py-2 text-[12px] font-semibold text-primary transition hover:bg-muted"
            >
              {tr("일정 추가")}</Link>
          </div>
        )}
      </section>

      {/* Education content */}
      <section className="pt-6" aria-label={tr("단계별 맞춤 교육 콘텐츠")}>
        
        <div className="px-5">
          
          <SectionTitle
            title={tr("{0}에게 필요한 콘텐츠", [pet.name])}
            eyebrow="FOR YOUR PET"
            actionLabel={tr("전체보기")}
            actionHref="/care"
          />
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-2">
          
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/care/learn/${article.slug}`}
              className="w-[208px] shrink-0 overflow-hidden rounded-[1.6rem] border border-border/80 bg-card transition hover:border-sage-300 active:scale-[0.99]"
            >
              
              <div className="relative h-[116px] overflow-hidden bg-muted">
                
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.cover}
                  alt={article.coverAlt}
                  className="size-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-cream/92 px-2.5 py-1 text-[10.5px] font-semibold text-forest">
                  
                  {article.tag}
                </span>
              </div>
              <div className="p-3.5">
                
                <p className="text-[13.5px] font-bold leading-snug tracking-tight text-balance">
                  
                  {article.title}
                </p>
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">{tr("{0}분 읽기", [article.minutes])}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <p className="mt-8 text-center font-serif text-[11px] italic tracking-[0.2em] text-muted-foreground/80">
        
        FOUR PAWS, FOR SMILES.
      </p>
    </div>
  )
}
