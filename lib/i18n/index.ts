import { en } from './en'

export type Locale = 'ko' | 'en'
export const LOCALE_KEY = 'pawsmile.locale'

/** 저장한 선택 > 브라우저·기기 언어. 서버에서 미리 그릴 때는 한국어입니다. */
export function getLocale(): Locale {
  if (typeof window === 'undefined') return 'ko'
  try {
    const saved = localStorage.getItem(LOCALE_KEY)
    if (saved === 'ko' || saved === 'en') return saved
  } catch {
    // 저장소를 쓸 수 없으면 기기 언어를 따릅니다.
  }
  const first = navigator.languages?.[0] ?? navigator.language ?? 'ko'
  return first.toLowerCase().startsWith('ko') ? 'ko' : 'en'
}

/** 한국어 원문을 키로 씁니다. 번역이 없으면 원문을 그대로 보여 줍니다. */
export function tr(source: string, args?: unknown[], locale: Locale = getLocale()): string {
  const text = locale === 'en' ? (en[source] ?? source) : source
  if (!args) return text
  return text.replace(/\{(\d+)\}/g, (_, index) => {
    const value = args[Number(index)]
    return value === null || value === undefined || value === false ? '' : String(value)
  })
}

/** 저장 후 새로 읽어 모든 화면에 반영합니다. 앱(정적 파일)은 첫 화면을 거쳐 돌아옵니다. */
export function setLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_KEY, locale)
  } catch {
    return
  }
  if ('Capacitor' in window) window.location.assign('/')
  else window.location.reload()
}
