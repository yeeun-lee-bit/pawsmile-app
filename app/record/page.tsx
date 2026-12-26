import { Suspense } from 'react'
import type { Metadata } from 'next'
import { RecordClient } from '@/components/pawsmile/record/RecordClient'

export const metadata: Metadata = {
  title: '기록',
  description: '양치와 구강 상태, 몸무게, 병원 방문까지 아이의 하루를 기록해요.',
}

export default function RecordPage() {
  return (
    <Suspense fallback={null}>
      <RecordClient />
    </Suspense>
  )
}
