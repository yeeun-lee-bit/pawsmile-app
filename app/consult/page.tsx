import type { Metadata } from 'next'
import { ConsultClient } from '@/components/pawsmile/health/ConsultClient'

export const metadata: Metadata = {
  title: '상담 질문 준비',
  description: '관찰되는 모습을 골라 상담 질문을 정리하고 복사해 보세요.',
}

export default function ConsultPage() {
  return <ConsultClient />
}
