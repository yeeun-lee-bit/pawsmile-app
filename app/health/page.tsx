import type { Metadata } from 'next'
import { HealthClient } from '@/components/pawsmile/health/HealthClient'

export const metadata: Metadata = {
  title: '건강',
  description: '구강, 눈, 피부, 노령견 건강까지 매일의 돌봄 이야기와 양치 적응 프로그램을 만나보세요.',
}

export default function HealthPage() {
  return <HealthClient />
}
