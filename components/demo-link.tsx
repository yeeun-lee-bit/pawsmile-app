'use client'

import Link from 'next/link'
import { useApp } from '@/lib/store'

/** 시작 화면의 데모 버튼. 저장되지 않는 체험 모드로 홈을 엽니다. */
export function DemoLink(props: Omit<React.ComponentProps<typeof Link>, 'href' | 'onClick'>) {
  const { ready, actions } = useApp()
  return (
    <Link
      {...props}
      href="/home"
      onClick={(event) => {
        // 저장된 기록을 읽기 전에 누르면 데모와 섞일 수 있어 기다립니다.
        if (!ready) event.preventDefault()
        else actions.loadDemo()
      }}
    />
  )
}
