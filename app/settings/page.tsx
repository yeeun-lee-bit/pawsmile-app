import type { Metadata } from 'next'
import { SettingsClient } from '@/components/pawsmile/settings/SettingsClient'

export const metadata: Metadata = {
  title: '설정',
  description: '양치 시간과 소리, 기기에 저장된 기록의 백업과 삭제를 관리해요.',
}

export default function SettingsPage() {
  return <SettingsClient />
}
