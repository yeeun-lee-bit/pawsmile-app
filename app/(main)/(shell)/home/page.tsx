'use client'
import { WelcomeMusic } from '@/components/paw-audio'
import { useEffect, useState } from 'react'
import { compressImage } from '@/lib/image'
import Link from 'next/link'
import { Bell, Camera, Check, ChevronRight, Plus, Timer } from 'lucide-react'
import { PetAvatar } from '@/components/ui/kit'
import { fullDateLabel, parseKey, weekdayName, todayKey, formatDuration } from '@/lib/dates'
import { getActivePet, brushedOn, currentStreak, habitRange } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { tr } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export default function HomePage() {
 const {state,actions}=useApp()
 const [cover,setCover]=useState('')
 const [photoError,setPhotoError]=useState('')
 useEffect(()=>{try{setCover(localStorage.getItem('pawsmile.homePhoto')||'')}catch{}},[])
 const upload=async(file?:File)=>{if(!file)return;try{const src=await compressImage(file);setCover(src);try{localStorage.setItem('pawsmile.homePhoto',src)}catch{setPhotoError('저장 공간이 부족해 이번 방문에만 표시됩니다.')}}catch{setPhotoError('사진을 불러오지 못했어요. 다른 사진을 선택해 주세요.')}}
 const pet=getActivePet(state)
 const today=todayKey()
 const log=pet?brushedOn(state,pet.id,today):null
 const streak=pet?currentStreak(state,pet.id,today):0
 const days=pet?habitRange(state,pet.id,28,today):Array.from({length:28},(_,i)=>{const d=new Date();d.setDate(d.getDate()-27+i);return {key:[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),done:false,isToday:i===27}})
 return <main className="safe-top min-h-full bg-white px-5 pb-8 text-[#24372c]">
 <header className="flex items-center justify-between pb-5"><span className="text-3xl font-bold tracking-tight text-forest">pawsmile.</span><div className="flex items-center"><WelcomeMusic/><Link href="/my/notifications" aria-label={tr("알림 설정 열기")} className="grid size-11 place-items-center"><Bell className="size-6" strokeWidth={1.7}/></Link></div></header>
 <p className="text-sm text-[#64766a]">{fullDateLabel(new Date())}</p>
 <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight">{tr("오늘도 건강한 미소를.")}</h1>
 <p className="mt-2 text-sm text-[#64766a]">{pet?pet.name+" · "+tr("함께하는 건강한 하루"):tr("우리 아이와 함께하는 건강한 하루")}</p>
 <section className="mt-5 overflow-hidden rounded-[24px] border border-[#e4e9df] bg-[#faf9f4]"><div className="relative flex h-44 items-center justify-center bg-[#f1eee6]"><img src={cover||pet?.avatar||'/images/pet-miru.png'} alt={pet?.name||'반려견'} className="h-full w-full object-contain"/><label aria-label="우리 아이 사진 등록 또는 변경" className="absolute bottom-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full border border-[#e4e9df] bg-white text-[#365c48] shadow-sm"><Camera size={19}/><input type="file" accept="image/*" className="sr-only" onChange={e=>{void upload(e.target.files?.[0]);e.target.value=''}}/></label></div><div className="p-5"><p className="text-[11px] font-semibold tracking-widest text-[#71846f]">SMALL HABITS, HEALTHY SMILES</p><h2 className="mt-2 text-[25px] font-bold leading-tight tracking-tight text-[#294535]">더 오래, 더 건강하게.<br/>{pet?pet.name+'와 함께.':'사랑하는 우리 아이와.'}</h2><p className="mt-3 text-sm leading-relaxed text-[#526b59]">오늘의 작은 양치 습관으로 함께하는 내일을 지켜주세요.</p>{photoError&&<p role="status" className="mt-2 text-xs">{photoError}</p>}{!pet&&<Link href="/onboarding" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#365c48] px-4 text-sm font-bold text-white">{cover?'우리 아이 정보 등록하기':'반려견 등록하기'}<ChevronRight className="size-4"/></Link>}</div></section>

 {pet&&<div className="mt-3 flex flex-wrap items-center gap-2">{state.pets.map(p=><button key={p.id} onClick={()=>actions.setActivePet(p.id)} aria-pressed={p.id===pet.id} className={cn("flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm",p.id===pet.id?"border-forest bg-forest text-white":"border-border")}><PetAvatar pet={p} size="xs"/>{p.name}</button>)}<Link href="/my/pets" aria-label={tr("반려견 관리")} className="grid size-11 place-items-center"><Plus className="size-5"/></Link></div>}
 <section className="mt-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{tr("오늘의 양치")}</h2><p className="mt-1 text-sm text-[#64766a]">{log?tr("오늘의 양치를 마쳤어요")+" · "+formatDuration(log.durationSec):tr("하루 2분, 건강한 미소를 지켜주세요.")}</p></div><span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#eaf1e9] text-forest">{log?<Check/>:<Timer/>}</span></div><Link href="/records/brush#timer" className="mt-4 flex min-h-14 items-center justify-center rounded-2xl bg-forest px-4 text-base font-bold text-white">{log?tr("양치 기록 보기"):tr("양치 시작하기")}</Link></section>
 <section className="mt-7 rounded-[24px] border border-[#e4e9df] bg-[#fafbf8] p-4"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">스마일 잔디</h2><Link href="/records/brush" className="flex min-h-11 items-center text-xs text-forest">전체 기록<ChevronRight size={16}/></Link></div><p className="text-sm text-[#64766a]">작은 양치 습관으로 미소를 채워요.</p><div className="mt-4 grid grid-cols-7 gap-1.5">{days.map(d=><div key={d.key} aria-label={d.key+' '+(d.done?'양치 완료':'미기록')} className={cn('relative flex flex-col items-center rounded-lg py-1.5',d.done?'bg-[#dcebdc]':'bg-[#f0eee8]',d.isToday?'ring-1 ring-[#365c48]':'')}><svg viewBox="0 0 36 34" className="size-8 max-w-full" aria-hidden="true"><path d="M10 7 Q14 3 18 6 Q23 3 27 7 Q31 12 26 20 L23 27 Q21 29 19 22 Q18 18 16 22 Q14 29 12 26 L9 18 Q6 11 10 7Z" fill={d.done?'#ffffff':'#e2d4ae'} stroke={d.done?'#78a482':'#c9b98f'} strokeWidth="1.2"/>{d.done&&<path d="M28 3 L29 7 L33 8 L29 9 L28 13 L27 9 L23 8 L27 7Z" fill="#60976e"/>}</svg><span className="text-[10px] text-[#526b59]">{parseKey(d.key).getDate()}</span></div>)}</div><div className="mt-3 flex flex-wrap gap-3 text-xs text-[#64766a]"><span>최근 28일 · {days.filter(d=>d.done).length}일 완료</span><span>연속 {streak}일</span></div>{streak>=7&&<p className="mt-2 text-sm font-semibold text-forest">{streak>=30?'30일 미소 배지':'7일 미소 배지'}</p>}<p className="mt-3 text-xs text-[#64766a]">치아 아이콘은 양치 기록을 나타내며 실제 치석 상태를 의미하지 않아요.</p>{!pet&&<Link href="/onboarding" className="mt-3 block text-sm font-semibold text-forest">우리 아이 등록하고 미소 채우기 →</Link>}</section>
 </main>
}
