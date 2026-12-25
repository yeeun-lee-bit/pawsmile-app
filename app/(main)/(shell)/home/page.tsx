'use client'
import { WelcomeMusic } from '@/components/paw-audio'
import Link from 'next/link'
import { Bell, Check, ChevronRight, Plus, Timer } from 'lucide-react'
import { PetAvatar } from '@/components/ui/kit'
import { fullDateLabel, parseKey, weekdayName, todayKey, formatDuration } from '@/lib/dates'
import { getActivePet, brushedOn, currentStreak, habitRange } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { tr } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export default function HomePage() {
 const {state,actions}=useApp()
 const pet=getActivePet(state)
 const today=todayKey()
 const log=pet?brushedOn(state,pet.id,today):null
 const streak=pet?currentStreak(state,pet.id,today):0
 const days=pet?habitRange(state,pet.id,7,today):Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {key:[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),done:false,isToday:i===6}})
 return <main className="safe-top min-h-full bg-white px-5 pb-8 text-[#24372c]">
 <header className="flex items-center justify-between pb-5"><span className="text-3xl font-bold tracking-tight text-forest">pawsmile.</span><div className="flex items-center"><WelcomeMusic/><Link href="/my/notifications" aria-label={tr("알림 설정 열기")} className="grid size-11 place-items-center"><Bell className="size-6" strokeWidth={1.7}/></Link></div></header>
 <p className="text-sm text-[#64766a]">{fullDateLabel(new Date())}</p>
 <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight">{tr("오늘도 건강한 미소를.")}</h1>
 <p className="mt-2 text-sm text-[#64766a]">{pet?pet.name+" · "+tr("함께하는 건강한 하루"):tr("우리 아이와 함께하는 건강한 하루")}</p>
 {pet?<div className="mt-5 flex items-center gap-4 rounded-2xl bg-[#eaf1e9] p-4"><img src={pet.avatar} alt={pet.name} className="size-16 rounded-full object-cover"/><div><p className="text-lg font-bold">{pet.name}</p><p className="text-sm text-[#64766a]">{pet.breed}</p></div></div>:<section className="mt-5 rounded-[28px] bg-[#365c48] p-6 text-white"><p className="text-xs font-semibold tracking-widest text-[#d4e4d7]">SMALL HABITS, HEALTHY SMILES</p><h2 className="mt-4 text-[28px] font-bold leading-tight tracking-tight">{tr("더 오래, 더 건강하게.")}<br/>{tr("사랑하는 우리 아이와.")}</h2><p className="mt-4 text-sm leading-relaxed text-[#e0ece2]">{tr("구강 건강은 전신 건강과 연결되어 있어요. 오늘의 작은 양치 습관으로 함께하는 내일을 지켜주세요.")}</p><Link href="/onboarding" className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#365c48]">{tr("우리 아이 등록하기")}<ChevronRight className="size-4"/></Link></section>}

 {pet&&<div className="mt-3 flex flex-wrap items-center gap-2">{state.pets.map(p=><button key={p.id} onClick={()=>actions.setActivePet(p.id)} aria-pressed={p.id===pet.id} className={cn("flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm",p.id===pet.id?"border-forest bg-forest text-white":"border-border")}><PetAvatar pet={p} size="xs"/>{p.name}</button>)}<Link href="/my/pets" aria-label={tr("반려견 관리")} className="grid size-11 place-items-center"><Plus className="size-5"/></Link></div>}
 <section className="mt-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{tr("오늘의 양치")}</h2><p className="mt-1 text-sm text-[#64766a]">{log?tr("오늘의 양치를 마쳤어요")+" · "+formatDuration(log.durationSec):tr("하루 2분, 건강한 미소를 지켜주세요.")}</p></div><span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#eaf1e9] text-forest">{log?<Check/>:<Timer/>}</span></div><Link href="/records/brush#timer" className="mt-4 flex min-h-14 items-center justify-center rounded-2xl bg-forest px-4 text-base font-bold text-white">{log?tr("양치 기록 보기"):tr("양치 시작하기")}</Link></section>
 <section className="mt-7 border-t border-[#e4ebe4] pt-5"><div className="flex items-center justify-between gap-2"><h2 className="text-lg font-bold">{tr("최근 7일 양치 습관")}</h2><Link href="/records/brush" className="flex min-h-11 items-center text-sm text-forest">{tr("전체 기록")}<ChevronRight className="size-4"/></Link></div><ul className="mt-3 grid grid-cols-7 gap-1">{days.map(d=><li key={d.key} className="flex min-w-0 flex-col items-center gap-2"><span className="text-xs text-[#64766a]">{weekdayName(parseKey(d.key).getDay())}</span><span aria-label={d.done?tr("양치 완료"):tr("기록 없음")} className={cn("grid size-8 place-items-center rounded-full border text-xs",d.done?"border-forest bg-forest text-white":d.isToday?"border-dashed border-forest":"border-[#e4ebe4] bg-[#f5f7f5]")}>{d.done?<Check className="size-4"/>:parseKey(d.key).getDate()}</span></li>)}</ul><p className="mt-4 text-sm text-[#64766a]">{pet?tr("연속 양치")+" "+streak+tr("일"):tr("반려견을 등록하면 양치 습관을 기록할 수 있어요.")}</p></section>
 </main>
}
