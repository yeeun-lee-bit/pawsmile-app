export const APP_VERSION = '1.0.0'

// ---- 출시 전에 채울 값 3개 ----------------------------------------------------
// 채운 뒤 `node scripts/privacy.mjs`를 실행하면 store/privacy-policy.html에도 같은 값이 들어간다.
// 비어 있는 동안에는 앱 화면에 해당 항목을 표시하지 않는다. 확인되지 않은 값을 넣지 않는다.
/** 실제로 받을 수 있는 문의 메일 */
export const CONTACT_EMAIL: string = 'yy24030839@gmail.com'
/** 처리방침에 적을 운영자 이름 */
export const OPERATOR_NAME: string = 'LY STUDIO'
/** 처리방침을 게시하는 날 (예: '2027년 1월 5일') */
export const POLICY_DATE: string = ''
