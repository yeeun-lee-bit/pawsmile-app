import type { ReactNode } from 'react'
import { BrandMark } from './Brand'

/** 없는 주소와 예상하지 못한 오류에서 함께 쓰는 안내 화면 */
export function Notice({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[80dvh] flex-col items-center justify-center px-6 text-center">
      <BrandMark className="h-14 w-14 rounded-[18px]" />
      <h1 className="mt-5 text-balance text-[21px] font-bold tracking-[-0.03em] text-foreground">{title}</h1>
      <p className="mt-2 max-w-[300px] text-pretty text-[14px] leading-relaxed text-muted-foreground">{body}</p>
      <div className="mt-6 flex w-full max-w-[280px] flex-col gap-2">{children}</div>
    </div>
  )
}
