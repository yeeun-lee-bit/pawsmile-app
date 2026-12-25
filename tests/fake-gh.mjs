// 서명 준비 스크립트 시험용 가짜 gh. 받은 명령과 값을 파일에 남기고 정해진 답을 돌려준다.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.env.FAKE_GH_DIR
const args = process.argv.slice(2)
mkdirSync(dir, { recursive: true })
appendFileSync(join(dir, 'calls.txt'), `${args[0]} ${args[1]} ${args[2] ?? ''}\n`)
if (args[0] === 'secret' && args[1] === 'list') process.stdout.write(process.env.FAKE_GH_SAVED ?? '')
if (args[0] === 'secret' && args[1] === 'set') {
  const body = args.includes('--body') ? args[args.indexOf('--body') + 1] : readFileSync(0, 'utf8').replace(/[\r\n]+$/, '')
  writeFileSync(join(dir, args[2]), body)
}
if (args[0] === 'api') console.log(args[1].includes('/workflows/') ? '123' : args[1].includes('artifacts') ? (process.env.FAKE_GH_NO_FILE ? '2001-01-01T00:00:00Z' : new Date().toISOString()) : args.includes('.run_started_at') ? '2026-01-01T00:00:00Z' : 'completed')
if (args[0] === 'run' && args[1] === 'download') { const out = args[args.indexOf('--dir') + 1]; mkdirSync(out, { recursive: true }); writeFileSync(join(out, 'app-release.aab'), 'test') }
