import type { Metadata } from 'next'
import { NearbyClient } from '@/components/pawsmile/health/NearbyClient'

export const metadata: Metadata = {
  title: '동물병원 찾기',
  description: '가까운 동물병원 등록 정보와 거리, 전화번호를 확인하고 지도에서 찾아보세요.',
}

export default function NearbyPage() {
  return <NearbyClient />
}
