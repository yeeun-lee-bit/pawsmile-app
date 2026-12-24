'use client'

import { usePathname } from 'next/navigation'
import { PawPrint } from 'lucide-react'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { BottomNav } from './bottom-nav'
import { tr } from '@/lib/i18n'

interface ScreenMeta {
  no: string
  ko: string
  en: string
  desc: string
}

const SCREENS: { prefix: string; exact?: boolean; meta: ScreenMeta }[] = [
  {
    prefix: '/',
    exact: true,
    meta: { no: '01', ko: tr("스플래시 · 브랜드 소개"), en: 'BRAND INTRO', desc: tr("네 발이 만드는 건강한 미소. PAWSMILE이 시작되는 곳이에요.") },
  },
  {
    prefix: '/home',
    meta: { no: '03', ko: tr("홈 건강관리"), en: 'HOME DASHBOARD', desc: tr("오늘의 미션, 연속 양치, 최근 습관과 다가오는 일정을 한눈에 확인해요.") },
  },
  {
    prefix: '/onboarding',
    meta: { no: '02', ko: tr("반려견 등록"), en: 'ONBOARDING', desc: tr("이름과 나이, 구강 고민을 입력하면 아이에게 맞는 관리가 시작돼요.") },
  },
  {
    prefix: '/records/brush',
    meta: { no: '04', ko: tr("일일 양치 기록"), en: 'DAILY BRUSHING', desc: tr("2분 타이머로 네 구간을 차근차근 닦고, 오늘의 기록을 남겨요.") },
  },
  {
    prefix: '/records',
    exact: true,
    meta: { no: '05', ko: tr("월간 건강 캘린더"), en: 'HEALTH CALENDAR', desc: tr("양치, 사진, 관찰, 진료를 하루하루 색으로 쌓아 올려요.") },
  },
  {
    prefix: '/capture',
    meta: { no: '06', ko: tr("구강 사진 촬영"), en: 'ORAL CAMERA', desc: tr("같은 각도로 꾸준히 촬영하고, 앨범에서 변화를 비교해요.") },
  },
  {
    prefix: '/records/observations',
    meta: { no: '07', ko: tr("구강 상태 관찰"), en: 'OBSERVATION LOG', desc: tr("잇몸 색과 입냄새의 변화를 그날그날 섬세하게 기록해요.") },
  },
  {
    prefix: '/care/training',
    meta: { no: '08', ko: tr("양치 적응 훈련"), en: '4-WEEK PROGRAM', desc: tr("4주, 8단계로 아이가 스스로 입을 내미는 순간을 만들어요.") },
  },
  {
    prefix: '/records/treatments',
    meta: { no: '09', ko: tr("진료 및 스케일링"), en: 'VET HISTORY', desc: tr("검진과 스케일링 이력, 다음 예정일까지 한 곳에 모아요.") },
  },
  {
    prefix: '/records/report',
    meta: { no: '10', ko: tr("건강관리 리포트"), en: 'MONTHLY REPORT', desc: tr("한 달의 습관을 점수와 그래프로 정리해 수의사도 이해하기 쉽게.") },
  },
  {
    prefix: '/my/pets',
    meta: { no: '11', ko: tr("다견 관리"), en: 'MY PETS', desc: tr("여러 마리 아이의 기록을 각각의 페이스로 관리해요.") },
  },
  {
    prefix: '/my/notifications',
    meta: { no: '12', ko: tr("알림 설정"), en: 'REMINDERS', desc: tr("양치 시간과 사진, 진료 알림을 내 일상에 맞게 조율해요.") },
  },
  {
    prefix: '/my/data',
    meta: { no: '13', ko: tr("데이터 관리"), en: 'DATA & PRIVACY', desc: tr("내 기록을 파일로 내보내거나 초기화할 수 있어요.") },
  },
  {
    prefix: '/my',
    exact: true,
    meta: { no: '13', ko: tr("마이페이지"), en: 'MY PAWSMILE', desc: tr("보호자 정보와 반려견, 설정, 데이터를 한 곳에서 관리해요.") },
  },
  {
    prefix: '/care/learn',
    meta: { no: '—', ko: tr("구강 교육 라이브러리"), en: 'CARE LIBRARY', desc: tr("아이의 나이와 고민에 맞춘 구강 케어 가이드.") },
  },
  {
    prefix: '/care',
    exact: true,
    meta: { no: '—', ko: tr("케어 허브"), en: 'CARE HUB', desc: tr("지금의 기록에 맞춰 훈련과 콘텐츠를 추천해 드려요.") },
  },
]

function resolveScreen(pathname: string): ScreenMeta {
  const matches = SCREENS.filter((s) =>
    s.exact ? pathname === s.prefix : pathname === s.prefix || pathname.startsWith(`${s.prefix}/`),
  )
  matches.sort((a, b) => b.prefix.length - a.prefix.length)
  return (
    matches[0]?.meta ?? {
      no: '—',
      ko: 'PAWSMILE',
      en: 'FOUR PAWS, FOR SMILES',
      desc: tr("매일의 작은 습관이 아이의 평생 미소를 지켜요."),
    }
  )
}

function BrandPanel({ screen }: { screen: ScreenMeta }) {
  const index = Number(screen.no) - 1
  return (
    <aside className="relative hidden overflow-hidden bg-forest text-cream lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      
      <div className="flex items-center justify-between">
        
        <div className="flex items-center gap-2.5">
          
          <PawPrint className="size-5" strokeWidth={1.7} />
          <span className="text-[13px] font-semibold tracking-[0.34em]">PAWSMILE</span>
        </div>
        <span className="text-[10.5px] tracking-[0.24em] text-cream-dim">SINCE 2026 · SEOUL</span>
      </div>

      <div className="max-w-md">
        
        <p className="text-[11px] font-medium tracking-[0.24em] text-sage-300">{tr("반려견 구강 헬스케어")}</p>
        <p className="mt-5 font-serif text-[clamp(3.2rem,5.4vw,5rem)] italic leading-[0.92] tracking-tight">
          
          Four paws,
        </p>
        <p className="font-serif text-[clamp(3.2rem,5.4vw,5rem)] leading-[0.92] tracking-tight">
          
          for smiles.
        </p>
        <p className="mt-7 max-w-sm text-[15px] leading-relaxed text-cream-dim">
          {tr("매일 2분의 양치를 습관으로. 사진으로 관찰하고, 기록으로 쌓아가는 반려견 구강 헬스케어.")}</p>
      </div>

      <div className="space-y-5">
        
        <div className="flex items-end gap-5">
          
          <span className="font-serif text-[64px] leading-none tabular-nums">{screen.no}</span>
          <div className="pb-1.5">
            
            <p className="text-[10.5px] font-medium tracking-[0.24em] text-sage-300">{screen.en}</p>
            <p className="mt-1 text-[19px] font-semibold tracking-tight">{screen.ko}</p>
          </div>
        </div>
        <p className="max-w-sm text-[13.5px] leading-relaxed text-cream-dim">{screen.desc}</p>
        <div className="flex gap-1.5" aria-hidden="true">
          
          {Array.from({ length: 13 }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-[3px] flex-1 rounded-full transition-colors',
                i === index ? 'bg-cream' : i < index ? 'bg-cream/40' : 'bg-cream/12',
              )}
            />
          ))}
        </div>
      </div>
    </aside>
  )
}

function BootScreen() {
  return (
    <div className="flex h-full min-h-[70dvh] flex-col items-center justify-center gap-6 px-8 text-center">
      
      <div className="anim-breathe grid size-16 place-items-center rounded-[1.4rem] bg-forest text-cream">
        
        <PawPrint className="size-8" strokeWidth={1.6} />
      </div>
      <div>
        
        <p className="text-[11px] font-semibold tracking-[0.34em] text-muted-foreground">PAWSMILE</p>
        <p className="mt-2 text-[13.5px] text-muted-foreground">{tr("오늘의 구강 기록을 준비하고 있어요")}</p>
      </div>
      <div className="relative h-[3px] w-32 overflow-hidden rounded-full bg-muted">
        
        <span className="anim-sheen absolute inset-y-0 w-1/2 rounded-full bg-primary" />
      </div>
    </div>
  )
}

export function PhoneStage({
  children,
  nav = true,
}: {
  children: React.ReactNode
  nav?: boolean
}) {
  const pathname = usePathname()
  const { ready, demo } = useApp()
  const screen = resolveScreen(pathname)

  return (
    <div className="min-h-dvh bg-shell lg:grid lg:h-dvh lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:overflow-hidden">
      
      <BrandPanel screen={screen} />

      <div className="flex h-dvh w-full justify-center bg-background lg:bg-shell lg:px-10 lg:py-8">
        
        <div
          id="phone-frame"
          className="relative flex h-full w-full flex-col overflow-hidden bg-background lg:max-h-[880px] lg:w-[412px] lg:rounded-[3rem] lg:border-[9px] lg:border-forest lg:shadow-[0_50px_90px_-40px_rgba(29,49,37,0.55)]"
        >
          
          {/* 화면 위 버튼을 가리지 않도록 별도 줄에 둡니다. */}
          {demo && (
            <div className="flex justify-center px-4 pb-1.5 pt-[max(0.5rem,env(safe-area-inset-top))]">
              
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-forest px-4 py-2 text-xs font-bold text-cream"
              >
                {tr("체험 모드 · 끝내기")}</button>
            </div>
          )}
          <main id="app-scroll" className="no-scrollbar flex-1 overflow-y-auto overscroll-contain">
            
            {ready ? children : <BootScreen />}
          </main>
          {nav && pathname !== '/onboarding' && <BottomNav />}
        </div>
      </div>
    </div>
  )
}
