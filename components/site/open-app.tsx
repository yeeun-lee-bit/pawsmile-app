'use client'

/** 소개 페이지에서 고른 언어를 앱에도 적용합니다. 앱에서 직접 고른 언어가 있으면 그대로 둡니다. */
export function OpenApp({ locale, label, className }: { locale: 'ko' | 'en'; label: string; className: string }) {
  return (
    <a
      href="/"
      className={className}
      onClick={() => {
        try {
          if (!localStorage.getItem('pawsmile.locale')) localStorage.setItem('pawsmile.locale', locale)
        } catch {
          // 저장할 수 없으면 기기 언어를 따릅니다.
        }
      }}
    >
      {label}
    </a>
  )
}
