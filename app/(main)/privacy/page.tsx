import type { Metadata } from 'next'
import { PrivacyView } from '@/components/privacy-view'

export const metadata: Metadata = { title: "개인정보처리방침" }

export default function Page() {
  return <PrivacyView />
}
