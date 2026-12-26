// 사용법: node tests/device-legacy.mjs <debug.apk>
// 오래된 WebView가 든 Android(예: Android 13 에뮬레이터 = Chrome 101)에서 화면 배치를 확인한다.
// 시험 도구의 선택 기능이 옛 WebView와 맞지 않아 화면 안에서 직접 누르고 잰다.
import { _android } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const PKG = 'com.lystudio.pawsmile', OUT = 'device-results'
mkdirSync(OUT, { recursive: true })
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 1e8 })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let failed = 0
const check = (name, ok, info = '') => { if (!ok) failed += 1; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info ? ` — ${info}` : ''}`) }
console.log(`Android ${adb('shell', 'getprop ro.build.version.release').trim()} (API ${adb('shell', 'getprop ro.build.version.sdk').trim()})`)
await sleep(40_000)
for (let i = 0; i < 5; i += 1) { try { adb('install', '-r', process.argv[2]); break } catch (error) { if (i === 4) throw error; await sleep(15_000) } }
adb('shell', `am start -W -n ${PKG}/${PKG}.MainActivity`)
const [device] = await _android.devices(); device.setDefaultTimeout(90_000)
const page = await (await device.webView({ pkg: PKG })).page()
const tap = async (label) => { const ok = await page.evaluate((t) => { const el = [...document.querySelectorAll('button,a')].find((x) => (x.getAttribute('aria-label') || x.textContent).trim() === t); el?.click(); return Boolean(el) }, label); if (!ok) throw new Error(`찾지 못함: ${label}`); await sleep(1500) }
const shot = async (name) => {
  await sleep(2500) // 화면이 나타나는 동작이 끝난 뒤 찍는다
  const png = execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }); writeFileSync(`${OUT}/legacy-${name}.png`, png)
  console.log(`IMG legacy-${name} ${await page.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = 300; c.height = Math.round(300 * i.height / i.width); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.6) }, `data:image/png;base64,${png.toString('base64')}`)}`)
}
for (let i = 0; i < 30 && !(await page.evaluate(() => document.body.innerText.includes('건너뛰기'))); i += 1) await sleep(1000)
const env = await page.evaluate(() => ({ chrome: navigator.userAgent.match(/Chrome\/([\d.]+)/)[1], translate: CSS.supports('translate', '1px'), width: screen.width, height: innerHeight }))
console.log(JSON.stringify(env))
check('첫 화면이 화면 높이를 채움', await page.evaluate(() => document.querySelector('main').getBoundingClientRect().height >= innerHeight - 1))
await shot('01-onboarding'); await tap('건너뛰기')
for (const tab of ['홈', '기록', '촬영', '건강', '우리집']) {
  if (tab !== '홈') await tap(tab)
  const bar = await page.evaluate(() => { const all = [...document.querySelectorAll('nav[aria-label="주요 메뉴"], nav[aria-label="주요 메뉴"] a')].map((el) => el.getBoundingClientRect()); return { ok: all.length === 6 && all.every((b) => b.left >= -0.5 && b.right <= screen.width + 0.5 && b.bottom <= innerHeight + 0.5) && document.documentElement.scrollWidth <= screen.width, left: Math.round(all[0].left), right: Math.round(all[0].right), width: screen.width } })
  check(`${tab}: 탭바 5개 메뉴가 모두 화면 안`, bar.ok, JSON.stringify(bar))
  if (['홈', '우리집'].includes(tab)) await shot(tab === '홈' ? '02-home' : '03-ourhome')
}
await tap('닉네임 정하기'); check('창 뒤 배경이 비쳐 보임', /rgba\(.*0\.35\)/.test(await page.evaluate(() => getComputedStyle(document.querySelector('[role=presentation] > button')).backgroundColor))); await shot('04-sheet'); await tap('닫기')
await tap('설정'); check('켜진 스위치 손잡이가 오른쪽', await page.evaluate(() => { const s = document.querySelector('[role=switch][aria-checked=true]'); return s.firstElementChild.getBoundingClientRect().left - s.getBoundingClientRect().left > 15 })); await shot('05-settings')
await device.close(); process.exit(failed ? 1 : 0)
