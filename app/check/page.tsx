import type { Metadata } from 'next'
import { CheckClient } from '@/components/pawsmile/check/CheckClient'

export const metadata: Metadata = {
  title: '촬영',
  description: '앞니, 잇몸 등 같은 각도로 아이의 미소를 기록하고 이전 사진과 비교해 보세요.',
}

export default function CheckPage() {
  return <CheckClient />
}
