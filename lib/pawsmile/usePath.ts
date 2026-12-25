import { usePathname } from 'next/navigation'

/** 앱 빌드(trailingSlash)에서는 '/record/'처럼 끝에 '/'가 붙으므로 비교 전에 떼어 낸다. */
export function usePath(): string {
  const pathname = usePathname()
  return pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname
}
