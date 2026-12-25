// 사용법: ./gradlew -q :app:dependencies --configuration releaseRuntimeClasspath > deps.txt && node scripts/audit-android.mjs deps.txt
// 출시 앱에 들어가는 Android 라이브러리를 정리하고 OSV(https://osv.dev) 취약점 DB와 대조한다.
import { readFileSync, writeFileSync } from 'node:fs'
const found = new Set()
for (const line of readFileSync(process.argv[2], 'utf8').split('\n')) {
  const m = line.match(/[+\\]--- ([\w.-]+):([\w.-]+)(?::([^\s]+))?(?: -> ([^\s]+))?/)
  if (m && (m[4] ?? m[3])) found.add(`${m[1]}:${m[2]}@${(m[4] ?? m[3]).split(':').pop()}`)
}
const list = [...found].sort()
if (list.length === 0) throw new Error('의존성을 읽지 못했습니다.')
const queries = list.map((item) => { const [name, version] = item.split('@'); return { package: { ecosystem: 'Maven', name }, version } })
const response = await fetch('https://api.osv.dev/v1/querybatch', { method: 'POST', body: JSON.stringify({ queries }) })
if (!response.ok) throw new Error(`OSV 응답 ${response.status}`)
const { results } = await response.json()
const bad = list.flatMap((item, i) => (results[i].vulns ?? []).map((v) => `${item}: https://osv.dev/vulnerability/${v.id}`))
const report = `Android 출시 의존성 ${list.length}개, 알려진 취약점 ${bad.length}건\n\n${bad.join('\n')}\n\n${list.join('\n')}\n`
writeFileSync('android-dependencies.txt', report)
console.log(report)
process.exit(bad.length ? 1 : 0)
