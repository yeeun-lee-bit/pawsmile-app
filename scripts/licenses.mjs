// 사용법: node scripts/licenses.mjs
// 설치된 운영 의존성에서 앱 내 라이선스 문서와 THIRD_PARTY_NOTICES.md를 만든다. 의존성을 바꾸면 다시 실행한다.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIRECT = new Set(Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies))
const byLicense = JSON.parse(execFileSync('pnpm', ['licenses', 'list', '--prod', '--json'], { encoding: 'utf8', maxBuffer: 1e8 }))
const packages = Object.values(byLicense).flat().map((item) => {
  const root = item.paths[0]
  const file = readdirSync(root).find((name) => /^(licen[cs]e|copying)/i.test(name))
  return { name: item.name, version: item.versions.join(', '), license: item.license, homepage: item.homepage ?? '', text: file ? readFileSync(join(root, file), 'utf8').trim() : '' }
}).sort((a, b) => a.name.localeCompare(b.name))
packages.push({ name: 'Pretendard (글꼴)', version: '', license: 'OFL-1.1', homepage: 'https://github.com/orioncactus/pretendard', text: readFileSync('licenses/Pretendard-OFL.txt', 'utf8').trim() })

// 같은 전문은 한 번만 싣는다.
const groups = new Map()
for (const item of packages) {
  const key = item.text || `(패키지에 라이선스 전문이 없음) ${item.license}`
  groups.set(key, [...(groups.get(key) ?? []), item])
}
const line = (item) => `${item.name}${item.version ? ` ${item.version}` : ''} — ${item.license}`
const full = [...groups].map(([text, items]) => `${items.map(line).join('\n')}\n\n${text}`).join('\n\n----------------------------------------\n\n')
const android = 'Android 앱에는 AndroidX, Kotlin 표준 라이브러리, kotlinx.coroutines (Apache-2.0)와 Capacitor 플러그인의 Android 라이브러리가 함께 포함됩니다.'
writeFileSync('public/licenses.txt', `${android}\n\n----------------------------------------\n\n${full}\n`)
const row = (item) => `| ${item.name} | ${item.version || '-'} | ${item.license} | ${item.homepage} |`
const table = (items) => `| 이름 | 버전 | 라이선스 | 주소 |\n|---|---|---|---|\n${items.map(row).join('\n')}`
writeFileSync('THIRD_PARTY_NOTICES.md', `# 오픈소스 고지 (THIRD PARTY NOTICES)

\`node scripts/licenses.mjs\`로 만든 문서입니다. 라이선스 전문은 \`public/licenses.txt\`에 있으며 앱의 설정 > 오픈소스 라이선스에서 볼 수 있습니다.

## 직접 사용하는 항목

${table(packages.filter((item) => DIRECT.has(item.name) || item.name.includes('글꼴')))}

## 함께 설치되는 항목

${table(packages.filter((item) => !DIRECT.has(item.name) && !item.name.includes('글꼴')))}

## Android 라이브러리

${android}
Gradle이 내려받는 Android 라이브러리의 하위 항목까지는 이 문서를 만든 환경에서 자동 집계하지 못했습니다.
`)
const odd = packages.filter((item) => !/MIT|Apache|BSD|ISC|OFL|0BSD|BlueOak/i.test(item.license))
console.log(`${packages.length}개 정리. 별도 확인 라이선스: ${odd.map(line).join('; ') || '없음'}. 전문 없음: ${packages.filter((i) => !i.text).map((i) => i.name).join(', ') || '없음'}`)
