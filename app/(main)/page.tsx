'use client'

import Image from 'next/image'
import Link from 'next/link'
import { DemoLink } from '@/components/demo-link'
import { LanguageSwitch } from '@/components/preferences'
import { ArrowRight, PawPrint, ShieldCheck, Sparkles } from 'lucide-react'
import { tr } from '@/lib/i18n'

const HIGHLIGHTS = [tr("2분 양치 타이머"), tr("구강 사진 비교"), tr("4주 적응 훈련")]

export default function SplashPage() {
  return (
    <main className="relative flex min-h-dvh flex-col bg-forest text-cream lg:grid lg:h-dvh lg:grid-cols-[1.04fr_1fr] lg:overflow-hidden">
      
      <section
        aria-label={tr("PAWSMILE 브랜드 사진")}
        className="relative h-[46dvh] min-h-[300px] w-full shrink-0 overflow-hidden lg:order-2 lg:h-full"
      >
        
        <Image
          src="/images/hero-dog.png"
          alt={tr("세이지 그린 배경 앞에 앉아 카메라를 바라보는 크림색 말티푸")}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-[center_46%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest via-forest/15 to-transparent lg:bg-gradient-to-r lg:from-forest/80 lg:via-forest/5 lg:to-transparent"
        />

        <div className="absolute left-6 top-[max(1.5rem,env(safe-area-inset-top))] flex items-center gap-2.5 lg:hidden">
          
          <PawPrint className="size-5" strokeWidth={1.7} />
          <span className="text-[13px] font-semibold tracking-[0.34em]">PAWSMILE</span>
        </div>

        <div className="absolute bottom-14 right-6 hidden text-right lg:block">
          
          <p className="font-serif text-[15px] italic text-cream/90">Miro, 4 years</p>
          <p className="mt-1 text-[10.5px] tracking-[0.24em] text-cream/70">MALTIPOO · SEOUL</p>
        </div>
      </section>

      <section className="anim-rise relative z-10 -mt-8 flex flex-1 flex-col rounded-t-[2.25rem] bg-forest px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-9 lg:order-1 lg:m-0 lg:justify-between lg:rounded-none lg:px-14 lg:py-12 xl:px-20 xl:py-16">
        
        <div className="hidden items-center justify-between lg:flex">
          
          <div className="flex items-center gap-2.5">
            
            <PawPrint className="size-5" strokeWidth={1.7} />
            <span className="text-[13px] font-semibold tracking-[0.34em]">PAWSMILE</span>
          </div>
          <span className="text-[10.5px] tracking-[0.24em] text-cream-dim">
            
            SINCE 2026 · SEOUL
          </span>
        </div>

        <div className="lg:flex lg:flex-1 lg:flex-col lg:justify-center">
          
          <p className="text-[11px] font-medium tracking-[0.24em] text-sage-300">
            {tr("반려견 구강 헬스케어")}</p>
          <h1 className="mt-4 tracking-tight">
            
            <span className="block font-serif text-[62px] italic leading-[0.9] sm:text-[74px] lg:text-[86px]">
              
              Four paws,
            </span>
            <span className="block font-serif text-[62px] leading-[0.9] sm:text-[74px] lg:text-[86px]">
              
              for smiles.
            </span>
          </h1>
          <p className="mt-6 text-[17px] font-semibold text-cream">
            {tr("네 발이 만드는, 건강한 미소.")}</p>
          <p className="mt-3 max-w-[21rem] text-[14px] leading-relaxed text-cream-dim">
            {tr("매일 2분의 양치, 한 달에 한 번의 구강 사진. 아이의 구강 건강을 가장 다정한 방법으로 기록해요.")}</p>

          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2">
            
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-[12.5px] text-cream/90">
                
                <Sparkles className="size-3.5 text-sage-300" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 space-y-2.5 lg:mt-0">
          
          <Link
            href="/onboarding"
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-cream text-[15.5px] font-bold text-forest transition hover:bg-white active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cream/30"
          >
            {tr("PAWSMILE 시작하기")}<ArrowRight className="size-[18px]" />
          </Link>
          <DemoLink
            className="inline-flex h-13 min-h-[52px] w-full items-center justify-center rounded-full border border-cream/25 text-[14.5px] font-semibold text-cream transition hover:border-cream/50 hover:bg-cream/5 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cream/20"
          >
            {tr("데모 계정으로 둘러보기")}</DemoLink>
          <p className="text-center text-[12px] text-cream-dim">
            <Link href="/about" className="underline underline-offset-4">{tr("서비스 소개 · 베타 테스트")}</Link>
          </p>
          <p className="flex items-center justify-center gap-1.5 pt-1.5 text-[11.5px] text-cream-dim">
            
            <ShieldCheck className="size-3.5" aria-hidden="true" />{tr("기록·예방관리 지원 앱 · 진단을 대신하지 않아요")}</p>
          <LanguageSwitch />
        </div>
      </section>
    </main>
  )
}
