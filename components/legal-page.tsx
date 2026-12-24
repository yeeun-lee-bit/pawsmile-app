'use client'

import Link from 'next/link'
import { tr } from '@/lib/i18n'

export function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <main className="mx-auto max-w-xl px-6 pb-12 pt-[max(2rem,env(safe-area-inset-top))]">
      
      <p className="text-[12px] font-semibold tracking-[0.34em] text-forest">PAWSMILE</p>
      <h1 className="mt-4 text-[24px] font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-[12px] text-muted-foreground">
        {tr("초안입니다. 출시 전에 운영자명, 문의처, 시행일을 확정하고 법률 검토를 받아야 합니다.")}</p>
      {sections.map(([heading, body]) => (
        <section key={heading} className="mt-6">
          
          <h2 className="text-[15px] font-bold">{heading}</h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{body}</p>
        </section>
      ))}
      <Link href="/my" className="mt-10 inline-block text-[13.5px] font-semibold underline underline-offset-4">
        {tr("MY로 돌아가기")}</Link>
    </main>
  )
}
