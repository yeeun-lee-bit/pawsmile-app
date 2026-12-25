'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { toast } from 'sonner'
import { PawPrint } from 'lucide-react'
import { useApp } from '@/lib/store'
import { tr } from '@/lib/i18n'

export function NoPetState({
  title = tr("아직 등록된 반려견이 없어요"),
  description = tr("반려견을 등록하면 이곳에서 아이의 건강 기록을 관리할 수 있어요."),
}: {
  title?: string
  description?: string
}) {
  const { actions } = useApp()
  const pathname = usePathname()

  return (
    <div className="safe-top flex min-h-full flex-col items-center justify-center px-6 py-16 text-center">
      
      <span className="grid size-16 place-items-center rounded-[1.5rem] bg-forest text-cream">
        
        <PawPrint className="size-7" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-[20px] font-bold tracking-tight text-balance">{title}</h1>
      <p className="mt-2 max-w-[17rem] text-[13px] leading-relaxed text-muted-foreground">
        
        {description}
      </p>
      <Link
        href="/onboarding"
        onClick={() => { try { sessionStorage.setItem("pawsmile.return", pathname) } catch {} }}
        className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-[14px] font-semibold text-primary-foreground transition hover:bg-sage-700 active:scale-[0.99]"
      >
        {tr("반려견 등록하기")}</Link>
      <Link href="/home" className="mt-3 text-sm font-semibold text-primary">{tr("나중에 등록하기")}</Link>
      <button
        type="button"
        onClick={() => {
          actions.loadDemo()
          toast.success(tr("데모 데이터를 불러왔어요"))
        }}
        className="mt-3 text-[12.5px] font-semibold text-primary underline-offset-4 hover:underline"
      >
        {tr("데모 데이터 불러오기")}</button>
    </div>
  )
}
