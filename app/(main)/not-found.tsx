'use client'

import Link from 'next/link'
import { ArrowLeft, PawPrint } from 'lucide-react'
import { tr } from '@/lib/i18n'

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-forest px-6 py-16 text-center text-cream">
      
      <div className="flex items-center gap-2.5">
        
        <PawPrint className="size-5" strokeWidth={1.7} aria-hidden="true" />
        <span className="text-[13px] font-semibold tracking-[0.34em]">PAWSMILE</span>
      </div>
      <p className="mt-10 font-serif text-[96px] italic leading-none tracking-tight">404</p>
      <h1 className="mt-5 text-[22px] font-bold tracking-tight">{tr("길을 잃었어요")}</h1>
      <p className="mt-2 max-w-[19rem] text-[13.5px] leading-relaxed text-cream-dim">
        {tr("찾으시는 화면이 없거나 주소가 바뀌었어요. 홈으로 돌아가 오늘의 구강 기록을 이어가세요.")}</p>
      <Link
        href="/home"
        className="mt-7 inline-flex h-13 items-center justify-center gap-2 rounded-full bg-cream px-7 text-[14.5px] font-bold text-forest transition hover:bg-white active:scale-[0.99]"
      >
        
        <ArrowLeft className="size-[18px]" aria-hidden="true" />{tr("홈으로 돌아가기")}</Link>
      <Link
        href="/"
        className="mt-3 text-[13px] font-semibold text-cream-dim underline-offset-4 hover:text-cream hover:underline"
      >
        {tr("브랜드 소개 보기")}</Link>
    </main>
  )
}
