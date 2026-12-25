import { SitePageView } from '@/components/site/page'
import { pageMetadata } from '@/lib/site/config'
import { pageContent } from '@/lib/site/content'

const content = pageContent('ko', 'feedback')
export const metadata = pageMetadata('feedback', 'ko', content.title, content.description)

export default function Page() {
  return <SitePageView locale="ko" page="feedback" />
}
