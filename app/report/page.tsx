import type { Metadata } from 'next'
import { ReportClient } from '@/components/pawsmile/report/ReportClient'

export const metadata: Metadata = {
  title: '건강 리포트',
  description: '보호자가 기록한 양치와 건강 관찰을 진료에 활용할 수 있는 리포트로 정리해요.',
}

export default function ReportPage() {
  return <ReportClient />
}
