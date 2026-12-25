// 사용법: node tests/device-oldest.mjs <debug.apk>
// 지원하지 않는 옛 WebView(Android 11 에뮬레이터 = Chrome 83)에서 빈 화면 대신 한국어 업데이트 안내가 나오는지 본다.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const PKG = 'com.lystudio.pawsmile'
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 1e8 })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(40_000)
for (let i = 0; i < 5; i += 1) { try { adb('install', '-r', process.argv[2]); break } catch (error) { if (i === 4) throw error; await sleep(15_000) } }
console.log(`Android ${adb('shell', 'getprop ro.build.version.release').trim()}, WebView ${adb('shell', 'dumpsys webviewupdate').match(/Current WebView package.*/)?.[0]}`)
adb('shell', `am start -W -n ${PKG}/${PKG}.MainActivity`)
let text = ''
for (let i = 0; i < 20 && !text.includes('업데이트해 주세요'); i += 1) {
  await sleep(4000)
  try { text = adb('shell', 'uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; cat /sdcard/ui.xml') } catch { /* 화면이 바뀌는 중 */ }
}
mkdirSync('device-results', { recursive: true }); writeFileSync('device-results/oldest.png', execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }))
const ok = text.includes('업데이트해 주세요') && text.includes('Android System WebView')
console.log(`${ok ? 'PASS' : 'FAIL'} 지원하지 않는 WebView에서 한국어 업데이트 안내 표시${ok ? '' : ` — ${[...text.matchAll(/text="([^"]+)"/g)].map((m) => m[1]).join(' | ').slice(0, 400)}`}`)
process.exit(ok ? 0 : 1)
