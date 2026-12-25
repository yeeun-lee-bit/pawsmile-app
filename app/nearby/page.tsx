import type { Metadata } from 'next'
import { NearbyClient } from '@/components/pawsmile/health/NearbyClient'

export const metadata: Metadata = {
  title: '우리 동네',
  description: '동네 동물병원과 산책 장소, 반려견 모임을 지도에서 찾아보세요.',
}

export default function NearbyPage() {
  return <NearbyClient />
}
