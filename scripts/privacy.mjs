// 사용법: node scripts/privacy.mjs
// lib/pawsmile/appInfo.ts의 운영자·메일·시행일을 store/privacy-policy.html에 채운다.
import { readFileSync, writeFileSync } from 'node:fs'

const info = readFileSync('lib/pawsmile/appInfo.ts', 'utf8')
const value = (name) => info.match(new RegExp(`${name}: string = '([^']*)'`))[1]
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const missing = []
let html = readFileSync('store/privacy-policy.html', 'utf8')
for (const [key, name, label] of [['operator', 'OPERATOR_NAME', '운영자 이름'], ['email', 'CONTACT_EMAIL', '실제로 받는 이메일'], ['date', 'POLICY_DATE', '게시일']]) {
  const text = value(name)
  if (!text) missing.push(`${label}(${name})`)
  html = html.replace(new RegExp(`<(mark|span) data-fill="${key}">[^<]*</(mark|span)>`, 'g'), text ? `<span data-fill="${key}">${escape(text)}</span>` : `<mark data-fill="${key}">[${label}]</mark>`)
}
writeFileSync('store/privacy-policy.html', html)
console.log(missing.length ? `아직 비어 있어 게시할 수 없습니다: ${missing.join(', ')}` : '모두 채워졌습니다. store/privacy-policy.html을 게시하세요.')
process.exitCode = missing.length ? 1 : 0
