export const APP_VERSION = '1.0.0'

// ---- 출시 전에 채울 값 3개 ----------------------------------------------------
// 채운 뒤 `node scripts/privacy.mjs`를 실행하면 store/privacy-policy.html에도 같은 값이 들어간다.
// 비어 있는 동안에는 앱 화면에 해당 항목을 표시하지 않는다. 확인되지 않은 값을 넣지 않는다.
/** 실제로 받을 수 있는 문의 메일 */
export const CONTACT_EMAIL: string = 'yy24030839@gmail.com'
/** 처리방침에 적을 운영자 이름 */
export const OPERATOR_NAME: string = 'LY STUDIO'
/** 처리방침·약관 시행일. 실제 배포일이 정해지면 날짜로 바꾼다 (예: '2027년 1월 5일') */
export const POLICY_DATE: string = 'Google Play에 처음 배포한 날(비공개 테스트 포함)'
/** 웹의 앱 전용 방침·약관 페이지가 실제로 열리는 것을 확인한 뒤 true로 바꾼다. false이면 앱에 링크를 보이지 않는다. */
export const POLICY_PAGES_LIVE: boolean = false
/** 공식 웹사이트와 앱 전용 방침·약관 페이지 (pawsmile-web 저장소) */
export const SITE_URL = 'https://pawsmile-web.pages.dev'
export const PRIVACY_URL = `${SITE_URL}/app-privacy/`
export const TERMS_URL = `${SITE_URL}/app-terms/`
