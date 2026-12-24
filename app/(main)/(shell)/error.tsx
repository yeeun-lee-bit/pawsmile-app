'use client'

import Link from 'next/link'
import { CircleAlert, RotateCcw } from 'lucide-react'
import { tr } from '@/lib/i18n'

export default function ShellError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="safe-top flex min-h-full flex-col items-center justify-center px-6 py-16 text-center">
      
      <span className="grid size-16 place-items-center rounded-[1.5rem] bg-clay-soft text-clay">
        
        <CircleAlert className="size-7" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <p className="mt-5 text-[10.5px] font-semibold tracking-[0.22em] text-sage-500">
        
        SOMETHING WENT WRONG
      </p>
      <h1 className="mt-1.5 text-[21px] font-bold leading-snug tracking-tight text-balance">
        {tr("화면을 불러오지 못했어요")}</h1>
      <p className="mt-2 max-w-[17rem] text-[13px] leading-relaxed text-muted-foreground">
        {tr("잠시 후 다시 시도해 주세요. 문제가 계속되면 홈으로 돌아가 다른 화면을 이용해 주세요.")}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-semibold text-primary-foreground transition hover:bg-sage-700 active:scale-[0.99]"
      >
        
        <RotateCcw className="size-4" aria-hidden="true" />{tr("다시 시도")}</button>
      <Link
        href="/home"
        className="mt-3 text-[13px] font-semibold text-primary underline-offset-4 hover:underline"
      >
        {tr("홈으로 돌아가기")}</Link>
    </div>
  )
}
