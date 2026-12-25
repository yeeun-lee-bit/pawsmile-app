import { PawPrint } from 'lucide-react'
import { FeedbackForm } from '@/components/site/feedback-form'
import { OpenApp } from '@/components/site/open-app'
import { PAGES, SITE_URL, sitePath, type SiteLocale, type SitePage } from '@/lib/site/config'
import { SITE, pageContent } from '@/lib/site/content'

export function SitePageView({ locale, page }: { locale: SiteLocale; page: SitePage }) {
  const t = SITE[locale]
  const c = pageContent(locale, page)
  const other = locale === 'ko' ? 'en' : 'ko'
  const jsonLd = page === 'about' && {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'PAWSMILE', url: SITE_URL },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: 'PAWSMILE', url: SITE_URL, inLanguage: ['ko', 'en'] },
      { '@type': 'SoftwareApplication', name: 'PAWSMILE', applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', url: SITE_URL + sitePath(page, locale), description: c.description, inLanguage: locale },
    ],
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />}
      <header className="bg-forest text-cream">
        <nav aria-label="PAWSMILE" className="mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 text-[13px]">
          <a href={sitePath('about', locale)} className="mr-auto flex items-center gap-2 font-semibold tracking-[0.3em]">
            <PawPrint className="size-4" aria-hidden="true" />
            PAWSMILE
          </a>
          {PAGES.map((p) => (
            <a key={p} href={sitePath(p, locale)} aria-current={p === page ? 'page' : undefined} className="aria-[current=page]:underline underline-offset-4">
              {t.nav[p]}
            </a>
          ))}
          <a href={sitePath(page, other)} hrefLang={other} lang={other} className="underline underline-offset-4">{t.other}</a>
        </nav>
      </header>
      <main className="mx-auto max-w-2xl px-5 py-10 break-keep">
        <h1 className="text-[28px] font-bold leading-snug tracking-tight">{c.heading}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground/85">{c.lead}</p>
        <OpenApp locale={locale} label={t.open} className="mt-5 inline-flex h-12 items-center rounded-full bg-forest px-6 text-[14.5px] font-bold text-cream" />
        {c.sections.map(([heading, body]) => (
          <section key={heading} className="mt-8">
            <h2 className="text-[18px] font-bold">{heading}</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed">{body}</p>
          </section>
        ))}
        {page === 'about' && (
          <section className="mt-10">
            <h2 className="text-[20px] font-bold">{t.about.faqTitle}</h2>
            {t.about.faq.map(([q, a]) => (
              <div key={q} className="mt-4">
                <h3 className="text-[15px] font-bold">{q}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-foreground/85">{a}</p>
              </div>
            ))}
          </section>
        )}
        {page !== 'about' && <FeedbackForm locale={locale} />}
      </main>
    </div>
  )
}
