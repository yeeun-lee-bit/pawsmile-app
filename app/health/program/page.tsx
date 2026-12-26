import type { Metadata } from 'next'
import { ProgramClient } from '@/components/pawsmile/health/ProgramClient'

export const metadata: Metadata = {
  title: '양치 적응 프로그램',
  description: '입 주변 만지기부터 양치 습관 만들기까지 다섯 단계로 천천히 적응해요.',
}

export default function ProgramPage() {
  return <ProgramClient />
}
