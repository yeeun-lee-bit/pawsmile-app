import { SitePageView } from '@/components/site/page'
import { pageMetadata } from '@/lib/site/config'
import { pageContent } from '@/lib/site/content'

const content = pageContent('en', 'feedback')
export const metadata = pageMetadata('feedback', 'en', content.title, content.description)

export default function Page() {
  return <SitePageView locale="en" page="feedback" />
}
