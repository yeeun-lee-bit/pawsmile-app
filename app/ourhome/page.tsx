import type { Metadata } from 'next'
import { OurHomeClient } from '@/components/pawsmile/ourhome/OurHomeClient'

export const metadata: Metadata = {
  title: '우리집',
  description: '보호자와 반려견의 가족 공간에서 우리 아이들을 관리하고 함께한 기록을 돌아보세요.',
}

export default function OurHomePage() {
  return <OurHomeClient />
}
