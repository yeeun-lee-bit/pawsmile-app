import { SitePageView } from '@/components/site/page'
import { pageMetadata } from '@/lib/site/config'
import { pageContent } from '@/lib/site/content'

const content = pageContent('en', 'about')
export const metadata = pageMetadata('about', 'en', content.title, content.description)

export default function Page() {
  return <SitePageView locale="en" page="about" />
}
