import type { Metadata } from 'next'
import { TermsView } from '@/components/terms-view'

export const metadata: Metadata = { title: "이용약관" }

export default function Page() {
  return <TermsView />
}
