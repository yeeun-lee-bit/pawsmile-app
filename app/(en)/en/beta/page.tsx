import { SitePageView } from '@/components/site/page'
import { pageMetadata } from '@/lib/site/config'
import { pageContent } from '@/lib/site/content'

const content = pageContent('en', 'beta')
export const metadata = pageMetadata('beta', 'en', content.title, content.description)

export default function Page() {
  return <SitePageView locale="en" page="beta" />
}
