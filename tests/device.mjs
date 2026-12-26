// 사용법: node tests/device.mjs <debug.apk> <debug-v2.apk> <release-signed.apk> <test-ime.apk>
// 연결된 Android 기기·에뮬레이터에서 실제 APK를 설치해 확인한다. 기기에 있던 PAWSMILE 데이터는 지워진다.
import { _android } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const [debugApk, upgradeApk, releaseApk, imeApk] = process.argv.slice(2)
const PKG = 'com.lystudio.pawsmile'
const OUT = 'device-results'
mkdirSync(OUT, { recursive: true })
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 1e8 })
const sh = (command) => adb('shell', command)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const results = []
function check(name, ok, info = '') {
  results.push({ name, ok: Boolean(ok), info: String(info) })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${info !== '' ? ` — ${info}` : ''}`)
}
/** 결과 파일을 내려받지 않아도 볼 수 있도록 화면을 줄여 로그에 남긴다. */
async function logShot(name, box, taken) {
  if (!taken) shot(name)
  try {
    const data = await page.evaluate(async ([src, b]) => {
      const i = new Image(); i.src = src; await i.decode()
      const [x, y, w, h] = b ?? [0, 0, i.width, i.height]; const k = b ? Math.min(1, 220 / w) : 300 / w
      const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }); c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.6)
    }, [`data:image/png;base64,${readFileSync(`${OUT}/${name}.png`).toString('base64')}`, box])
    console.log(`IMG ${name} ${data}`)
  } catch (error) { console.log(`화면 기록 실패 ${name}: ${String(error.message).split('\n')[0]}`) }
}
async function step(name, fn) {
  if (name !== '설치·첫 실행' && !results[0]?.ok) return // 설치조차 되지 않았으면 나머지는 의미가 없다
  try { await Promise.race([fn(), new Promise((_, reject) => setTimeout(() => reject(new Error('이 단계가 제한 시간(18분)을 넘김')), 18 * 60_000).unref())]) } catch (error) {
    shot(`fail-${results.length}`)
    await diagnose()
    check(`${name}: 끝까지 실행`, false, String(error.message).split('\n').slice(0, 3).join(' | '))
  }
}
function shot(name) {
  writeFileSync(`${OUT}/${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }))
}
async function until(fn, ms = 15_000, gap = 500) {
  const end = Date.now() + ms
  for (;;) {
    let value
    try { value = await fn() } catch { value = undefined }
    if (value || Date.now() > end) return value
    await sleep(gap)
  }
}
const top = () => sh('dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity" || true')
let notResponding = 0
/** 화면 정보를 읽는다. 응답 지연 창이 떠 있으면 원인을 남기고 '대기'를 눌러 닫는다. */
function ui() {
  sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true')
  const xml = sh('cat /sdcard/ui.xml 2>/dev/null || true')
  if (!/isn't responding/.test(xml)) return xml
  notResponding += 1
  console.log('응답 지연 창:', xml.match(/text="([^"]*isn't responding)"/)?.[1])
  try {
    const trace = sh('cat $(ls -t /data/anr/* | head -1)')
    console.log(trace.match(/^(Subject|Cmd line).*$/gm)?.slice(0, 2).join('\n'))
    console.log(trace.match(/^"main"[\s\S]*?\n\n/m)?.[0].slice(0, 3500))
  } catch (error) { console.log('기록을 읽지 못함', String(error.message).slice(0, 200)) }
  const wait = node(xml, /text="Wait"/)
  if (wait) sh(`input tap ${wait.x} ${wait.y}`)
  return ''
}
function node(xml, pattern) {
  for (const tag of xml.match(/<node [^>]*>/g) ?? []) {
    if (!pattern.test(tag)) continue
    const [, x1, y1, x2, y2] = tag.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).map(Number)
    if (x2 > x1 && y2 > y1) return { x: (x1 + x2) >> 1, y: (y1 + y2) >> 1 }
  }
}
async function tapUi(pattern, ms = 60_000) {
  const spot = await until(() => node(ui(), pattern), ms)
  if (!spot) throw new Error(`화면에서 찾지 못함: ${pattern}`)
  sh(`input tap ${spot.x} ${spot.y}`)
}
const launch = () => sh(`am start -W -n ${PKG}/${PKG}.MainActivity`)

// 2코어 에뮬레이터에서 시스템 앱의 첫 동기화가 CPU를 모두 쓰면 앱과 무관한 응답 지연이 생긴다. 시험에 쓰지 않는 앱은 끈다.
// 원인 기록(/data/anr)을 읽을 수 있도록 관리자 권한 전환도 앱에 연결하기 전에 한 번만 한다.
try { adb('root'); await sleep(3000); adb('wait-for-device') } catch {}
for (const app of ['gms', 'googlequicksearchbox', 'apps.messaging', 'apps.wellbeing', 'youtube', 'apps.photos', 'apps.maps']) { try { sh(`pm disable-user --user 0 com.google.android.${app} >/dev/null 2>&1 || true`) } catch {} }
// 부팅 직후에는 시스템 서비스가 다시 시작되기도 하므로, 같은 system_server가 40초 동안 살아 있을 때까지 기다린다.
let pid = '', since = Date.now()
await until(() => {
  let now = ''
  try { now = sh('pidof system_server').trim(); sh('pm path android; cmd activity get-current-user') } catch { now = '' }
  if (!now || now !== pid) { pid = now; since = Date.now() }
  return now && Date.now() - since > 40_000
}, 6 * 60_000, 4000)
const [device] = await _android.devices()
device.setDefaultTimeout(60_000)
async function open() {
  launch()
  const view = await device.webView({ pkg: PKG })
  const page = await view.page()
  page.setDefaultTimeout(20_000)
  await page.waitForSelector('main#main:not(:has-text("준비하고"))')
  return page
}
async function restart() { sh(`am force-stop ${PKG}`); await sleep(1500); return open() }
const readDb = (page) => page.evaluate(() => new Promise((resolve, reject) => {
  const request = indexedDB.open('pawsmile-main', 1)
  request.onerror = () => reject(request.error)
  request.onsuccess = () => { const get = request.result.transaction('kv').objectStore('kv').get('state'); get.onsuccess = () => { request.result.close(); resolve(get.result) } }
}))
const at = (page, path) => page.waitForFunction((p) => location.pathname.replace(/\/$/, '') === p.replace(/\/$/, ''), path)
const nav = (page, name) => page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name, exact: true }).click()

console.log(`Android ${sh('getprop ro.build.version.release').trim()} (API ${sh('getprop ro.build.version.sdk').trim()})`)
sh('settings put global window_animation_scale 0; settings put system screen_off_timeout 1800000; svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard')
try { adb('uninstall', PKG) } catch {}
adb('logcat', '-c')

let page
let diagnosed = 0
/** 실패한 순간의 상태를 로그에 남긴다. */
async function diagnose() {
  try { console.log('--- 화면:', sh('dumpsys power | grep -m1 mWakefulness= || true').trim()) } catch { return }
  if ((diagnosed += 1) > 3) return
  console.log('--- 진단:', top().trim())
  try { console.log(await Promise.race([page.evaluate(() => `${location.href} hidden=${document.hidden} ready=${document.readyState}\n${document.body.innerText.slice(0, 400)}\n${document.body.innerHTML.length}`), sleep(5000).then(() => '페이지 응답 없음')])) } catch (error) { console.log(String(error.message).split('\n')[0]) }
  console.log([...new Set((ui().match(/text="[^"]+"/g) ?? []))].slice(0, 25).join(' '))
  console.log(adb('logcat', '-d').split('\n').filter((l) => /Capacitor|chromium|AndroidRuntime|crash|lowmemory|ANR|Process: /i.test(l)).slice(-60).map((l) => l.slice(0, 400)).join('\n'))
}
const navRect = (page) => page.evaluate(() => { const all = [...document.querySelectorAll('nav[aria-label="주요 메뉴"], nav[aria-label="주요 메뉴"] a')].map((el) => el.getBoundingClientRect()); return { ok: all.length === 6 && all.every((b) => b.left >= -0.5 && b.right <= screen.width + 0.5) && Math.max(document.documentElement.scrollWidth, innerWidth) <= screen.width + 0.5, left: Math.round(all[0].left), right: Math.round(all[0].right), width: screen.width } })
async function takePhoto(label) {
  const activity = await until(() => { const t = top(); return /camera/i.test(t) && t })
  if (label) check(label, activity, activity ? activity.trim().split(' ').at(-2) : top())
  await sleep(4000)
  for (let i = 0; i < 4; i += 1) { const skip = node(ui(), /text="(NEXT|Next|Got it|OK|Allow|While using the app|Only this time)"|permission_allow/); if (!skip) break; sh(`input tap ${skip.x} ${skip.y}`); await sleep(1500) }
  await tapUi(/shutter_button"|content-desc="(Shutter|Take photo|Shutter button)"/); await sleep(4000); shot('04-camera')
  await tapUi(/done_button"|content-desc="(Done|OK)"/)
}
await step('설치·첫 실행', async () => {
  adb('install', debugApk)
  page = await open()
  check('APK 설치·첫 실행', await page.getByText('우리 아이의 미소를').isVisible(), await page.evaluate(() => navigator.userAgent.match(/Chrome\/[\d.]+/)[0]))
  await sleep(1500); shot('01-onboarding')
  let photo = null
  try {
    await page.getByRole('button', { name: '우리 아이 사진으로 시작하기' }).click(); await page.getByRole('dialog').locator('button', { hasText: '사진 촬영' }).click()
    await takePhoto(); await at(page, '/pets/new'); photo = await page.getByAltText('우리 아이 프로필 사진').getAttribute('src')
    check('첫 실행: 카메라로 찍은 사진이 등록 화면에 들어옴', photo.startsWith('data:image/jpeg'), `${Math.round(photo.length / 1333)}KB`)
  } catch (error) {
    shot('fail-first-photo'); check('첫 실행: 카메라로 찍은 사진이 등록 화면에 들어옴', false, String(error.message).split('\n')[0])
    page = await restart(); await page.getByRole('button', { name: '건너뛰기' }).click(); await page.getByRole('link', { name: '우리 아이를 등록해 주세요' }).click(); await at(page, '/pets/new'); await page.getByRole('button', { name: '오트 캐릭터' }).click()
  }
  await page.getByLabel('이름').fill('보리'); await sleep(500); await logShot('01b-pet-new')
  await page.getByRole('button', { name: '등록하기' }).click(); await at(page, '/')
  for (const [name, path] of [['기록', '/record'], ['촬영', '/check'], ['건강', '/health'], ['우리집', '/ourhome'], ['홈', '/']]) { await nav(page, name); await at(page, path) }
  check('하단 탭 5개 이동', true)
  const bar = await navRect(page); check('탭바와 5개 메뉴가 모두 화면 안', bar.ok, JSON.stringify(bar))
  await sleep(800); await logShot('02-home')
  if (photo) check('등록한 이름과 사진이 홈에 표시', (await page.getByAltText('보리의 사진').getAttribute('src')) === photo)
})
await step('화면 영역', async () => {
  await nav(page, '우리집'); await page.getByRole('link', { name: '설정', exact: true }).click(); await at(page, '/settings'); await sleep(800)
  shot('03-settings')
  const info = await page.evaluate(() => { const p = document.createElement('div'); p.style.paddingTop = 'env(safe-area-inset-top)'; document.body.append(p); const inset = parseFloat(getComputedStyle(p).paddingTop); p.remove(); return { inset, y: document.querySelector('[aria-label="뒤로 가기"]').getBoundingClientRect().top, over: document.documentElement.scrollWidth - screen.width } })
  check('상태 표시줄과 상단 버튼이 겹치지 않음', info.y >= info.inset && info.over <= 0, JSON.stringify(info))
})
const keyboardShown = () => /mInputShown=true/.test(sh('dumpsys input_method | grep mInputShown || true'))
await step('키보드', async () => {
  sh('settings put secure show_ime_with_hard_keyboard 1'); adb('install', '-r', imeApk); await sleep(2000); sh('ime enable com.lystudio.testime/.TestIme'); sh('ime set com.lystudio.testime/.TestIme'); await sleep(1500)
  await page.getByRole('button', { name: '뒤로 가기' }).click(); await at(page, '/ourhome'); await page.getByRole('button', { name: /닉네임/ }).click()
  await page.getByRole('dialog').waitFor(); await tapUi(/class="android.widget.EditText"/)
  check('입력칸을 누르면 키보드가 뜸', await until(keyboardShown))
  await sleep(1500)
  const focus = () => page.evaluate(() => `${document.activeElement?.tagName}#${document.activeElement?.id} hasFocus=${document.hasFocus()} 화면=${innerHeight}/${visualViewport.height}`)
  console.log('입력 전 초점:', await focus(), sh('settings get secure default_input_method').trim())
  if (!(await focus()).startsWith('INPUT')) { await tapUi(/class="android.widget.EditText"/); await sleep(1500); console.log('다시 누른 뒤 초점:', await focus()) }
  // 시험용 키보드가 실제 키보드와 같은 경로로 '예은'을 조합한다. 가운데 '옝'은 다음 글자의 첫소리가 잠시 받침으로 붙는 두벌식 동작이다.
  const kept = []; const hex = (t) => t.charCodeAt(0).toString(16)
  sh(`am broadcast -a com.lystudio.testime.TYPE --es steps ${[['c', 'ㅇ'], ['c', '여'], ['c', '예'], ['c', '옝'], ['t', '예'], ['c', '으'], ['c', '은']].map(([k, t]) => `${k}:${hex(t)}`).join(',')},f`)
  for (let i = 0; i < 12; i += 1) { kept.push(keyboardShown()); await sleep(300) }
  console.log('입력 후 초점:', await focus()); console.log(adb('logcat', '-d', '-s', 'TestIme').split('\n').slice(-9).join('\n'))
  const field = page.getByRole('dialog').getByRole('textbox')
  check('한글을 한 자씩 조합해도 키보드가 닫히지 않고 글자가 정확함', kept.every(Boolean) && (await field.inputValue()) === '예은', `${await field.inputValue()} / 키보드 유지 ${kept.filter(Boolean).length}/${kept.length}`)
  sh('input text ab'); await sleep(1200)
  check('화면 키 입력도 이어서 들어감', (await field.inputValue()) === '예은ab' && keyboardShown(), await field.inputValue())
  const view = await page.evaluate(() => { const r = (el) => el.getBoundingClientRect(); const d = document.querySelector('[role=dialog]'); const save = [...d.querySelectorAll('button')].find((b) => b.textContent.trim() === '저장'); return { save: r(save).bottom, input: r(d.querySelector('input')).top, seen: visualViewport.height + visualViewport.offsetTop } })
  await logShot('03b-keyboard')
  check('키보드 위로 입력칸과 저장 버튼이 보임', view.save <= view.seen + 1 && view.input >= 0, JSON.stringify(view))
  await field.fill('예은'); await page.getByRole('dialog').getByRole('button', { name: '저장' }).click(); await page.getByRole('dialog').waitFor({ state: 'detached' })
  check('저장하면 키보드가 닫히고 호칭이 표시됨', (await page.getByText('예은 견주님', { exact: true }).isVisible()) && (await until(() => !keyboardShown())))
  await sleep(800); await logShot('03c-ourhome')
  await page.getByRole('link', { name: '설정', exact: true }).click(); await at(page, '/settings')
})
await step('알림', async () => {
  await page.getByRole('switch', { name: '양치 알림' }).click()
  await tapUi(/permission_allow_button"/); check('알림 권한 창이 뜨고 허용됨', true)
  await page.getByText('알려드릴게요').waitFor()
  const now = new Date(Date.now() + 3 * 60_000)
  const [h, m] = sh('date +%H:%M -d @' + Math.floor(now / 1000)).trim().split(':')
  await page.getByLabel('기본 양치 시간').fill(`${h}:${m}`)
  const alarms = await until(() => { const n = (sh('dumpsys alarm').match(new RegExp(`(RTC_WAKEUP|RTC) #\\d+: Alarm\\{[^}]*${PKG}`, 'g')) ?? []).length; return n >= 29 && n })
  check('30일치 알림이 시스템에 예약됨', alarms >= 29, `${alarms}개`)
})
await step('뒤로 가기', async () => {
  await page.getByRole('button', { name: '개인정보처리방침' }).click(); await page.getByRole('dialog').waitFor()
  sh('input keyevent 4'); await page.getByRole('dialog').waitFor({ state: 'detached' })
  check('뒤로 가기: 열린 시트만 닫힘', page.url().includes('/settings'))
  sh('input keyevent 4'); await at(page, '/ourhome'); check('뒤로 가기: 이전 화면', true)
})
await step('백업', async () => {
  await page.getByRole('link', { name: '설정', exact: true }).click(); await page.getByRole('button', { name: '백업 내보내기' }).click()
  await page.getByText('PAWSMILE 폴더에 백업을 저장했어요').waitFor()
  const name = sh('ls /sdcard/Documents/PAWSMILE/').trim()
  const saved = JSON.parse(sh(`cat /sdcard/Documents/PAWSMILE/${name}`)); const now = await readDb(page)
  check('Documents/PAWSMILE에 실제 백업 파일 생성·내용 일치', saved.app === 'PAWSMILE' && saved.state.pets[0].name === now.pets[0].name && saved.state.brushing.length === now.brushSessions.length && saved.state.photos.length === now.smilePhotos.length, name)
})
await step('동물병원 찾기', async () => {
  sh('cmd location set-location-enabled true || true')
  await nav(page, '건강').catch(async () => { await page.goto('https://localhost/'); await nav(page, '건강') })
  await at(page, '/health'); await page.getByRole('link', { name: /동물병원 찾기/ }).click(); await at(page, '/nearby')
  await page.getByRole('button', { name: '현 위치' }).click()
  // 권한 창이 그려지는 중에 누르면 눌림이 사라질 수 있으므로, 창이 닫힐 때까지 다시 누른다.
  await until(() => /GrantPermissionsActivity/.test(top()), 30_000)
  const closed = await until(async () => { const allow = node(ui(), /permission_allow_foreground_only_button"/); if (allow) sh(`input tap ${allow.x} ${allow.y}`); await sleep(1500); return !/GrantPermissionsActivity/.test(top()) }, 60_000)
  check('위치 권한 창이 뜨고 허용됨', closed)
  const found = await until(async () => { adb('emu', 'geo', 'fix', '126.80', '37.38'); return page.getByText('현재 위치 주변으로 검색해요.').isVisible() }, 40_000, 1000)
  const region = await page.getByLabel('지역 이름').inputValue()
  check('현 위치: 대략적 위치 권한만으로 지역을 찾음', found && region.startsWith('경기도'), region)
  const call = page.locator('section[aria-labelledby="hospital-results"] a[href^="tel:"]').first(); await call.waitFor(); await sleep(500); shot('05b-hospitals')
  const number = (await call.getAttribute('href')).slice(4); await call.click()
  const dialed = await until(() => /dialer/i.test(top()) && ui().replace(/[\s()-]/g, '').includes(number), 60_000, 1500)
  shot('05c-dialer'); check('전화하기: 번호가 입력된 전화 앱이 열림', dialed, top().trim().split(' ').at(-2))
  check('전화가 바로 걸리지 않음', /mCallState=0/.test(sh('dumpsys telephony.registry | grep -m1 mCallState || true')))
  launch(); await sleep(1500); await page.getByRole('button', { name: '뒤로 가기' }).click(); await at(page, '/health')
})
await step('카메라', async () => {
  await nav(page, '촬영').catch(async () => { await page.goto('https://localhost/'); await nav(page, '촬영') })
  await at(page, '/check'); await page.getByRole('button', { name: '앞니 촬영하기' }).click()
  await takePhoto('촬영 버튼이 기기 카메라 앱을 엶 (카메라 권한 없이)')
  await page.getByText('앞니 사진 확인').waitFor(); await sleep(500); shot('05-photo-preview')
  await page.getByRole('button', { name: '저장하기' }).click()
  const photo = await until(async () => (await readDb(page)).smilePhotos[0])
  check('촬영 → 미리보기 → 저장', photo?.dataUrl.startsWith('data:image/jpeg'), `${Math.round(photo.dataUrl.length / 1024)}KB`)
})
await step('양치 타이머', async () => {
  await nav(page, '홈'); await page.getByRole('link', { name: '양치 시작하기' }).click(); await at(page, '/brush'); await page.getByRole('button', { name: '양치 시작하기' }).click(); await sleep(2000)
  sh('svc power stayon false; settings put system screen_off_timeout 15000')
  check('양치 중 화면 켜짐 유지 설정', /KEEP_SCREEN_ON/.test(sh(`dumpsys window windows | grep -A25 "${PKG}/" || true`)))
  await sleep(40_000)
  const awake = /mWakefulness=Awake/.test(sh('dumpsys power'))
  sh('settings put system screen_off_timeout 1800000; svc power stayon true; input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard')
  check('화면 자동 꺼짐 15초 설정에서 40초 뒤에도 켜져 있음', awake)
  shot('06-brush')
  sh('input keyevent 4'); await page.getByText('양치를 그만둘까요?').waitFor(); check('양치 중 뒤로 가기: 확인 시트', true)
  await page.getByRole('button', { name: '그만두기' }).last().click(); await at(page, '/')
  await page.getByRole('button', { name: '이미 양치했어요' }).click(); await page.getByText('오늘의 양치를 마쳤어요').waitFor()
})
await step('오늘 양치 후 알림 생략', async () => {
  const today = await until(() => { const next = sh(`dumpsys alarm | grep -A3 "Alarm{.*${PKG}" | grep -oE "origWhen=[0-9-]+ [0-9:]+" || true`); return next && !next.includes(sh('date +%Y-%m-%d').trim()) ? 'none' : '' }, 8000)
  check('오늘 양치를 기록하면 오늘 알림이 취소됨', today === 'none')
})
sh('ime reset')
await step('알림 울림', async () => {
  const db = await readDb(page)
  await nav(page, '기록'); await at(page, '/record')
  await page.getByRole('button', { name: '양치 기록 자세히 보기' }).last().click(); await page.getByRole('button', { name: '이 기록 삭제' }).click(); await page.getByRole('button', { name: '삭제하기' }).click()
  await until(async () => (await readDb(page)).brushSessions.length === db.brushSessions.length - 1)
  await nav(page, '우리집'); await page.getByRole('link', { name: '설정', exact: true }).click()
  const [h, m] = sh(`date +%H:%M -d @${Math.floor(Date.now() / 1000) + 120}`).trim().split(':')
  await page.getByLabel('기본 양치 시간').fill(`${h}:${m}`); await sleep(3000)
  sh('input keyevent 3')
  const began = Date.now()
  const shown = await until(() => sh('dumpsys notification --noredact').includes('양치할 시간이에요'), 15 * 60_000, 5000)
  check('앱을 내려놓은 상태에서 알림이 실제로 울림', shown, shown ? `설정 시각 기준 약 ${Math.max(0, Math.round((Date.now() - began) / 1000 - 120))}초 늦음` : '15분 안에 울리지 않음')
  if (shown) {
    sh('cmd statusbar expand-notifications'); await sleep(2000); shot('07-notification')
    await tapUi(/text="양치할 시간이에요"/); const opened = await until(() => page.url().includes('/brush'))
    check('알림을 누르면 양치 화면이 열림', opened, page.url())
  }
})
let before
await step('런처 아이콘·스플래시', async () => {
  sh('input keyevent 3'); await sleep(2000); sh('input swipe 540 2000 540 400 200'); await sleep(2500)
  const xml = ui(); const tag = (xml.match(/<node [^>]*>/g) ?? []).find((t) => /(text|content-desc)="PAWSMILE"/.test(t))
  shot('10-launcher') // 앱이 뒤에 있으면 화면 처리가 멈추므로, 찍어만 두고 앱을 다시 연 뒤 살펴본다.
  page = await restart()
  if (!tag) { await logShot('10-launcher', undefined, true); check('앱 목록에 PAWSMILE 아이콘', false, '아이콘을 찾지 못함'); return }
  const [x1, y1, x2, y2] = tag.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).slice(1).map(Number)
  await logShot('10-launcher', [x1, y1, x2 - x1, y2 - y1], true)
  const colors = await page.evaluate(async ([src, x, y, w, h]) => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const g = c.getContext('2d'); g.drawImage(i, -x, -y); const d = g.getImageData(0, 0, w, h).data; let dark = 0, cream = 0; for (let k = 0; k < d.length; k += 4) { const near = (r, gg, b) => Math.abs(d[k] - r) + Math.abs(d[k + 1] - gg) + Math.abs(d[k + 2] - b) < 24; if (near(29, 49, 37)) dark += 1; if (near(246, 243, 233)) cream += 1 } return { dark, cream } }, [`data:image/png;base64,${readFileSync(`${OUT}/10-launcher.png`).toString('base64')}`, x1, y1, x2 - x1, y2 - y1])
  check('런처에 새 아이콘 색(#1D3125 바탕, #F6F3E9 발바닥)이 표시됨', colors.dark > 1500 && colors.cream > 600, JSON.stringify(colors))
  sh(`am force-stop ${PKG}`); await sleep(1000)
})
await step('종료 후 유지', async () => {
  page = await restart(); before = await readDb(page)
  check('강제 종료 후 다시 열어도 기록 유지', before.pets[0].name === '보리' && before.smilePhotos.length === 1)
})
await step('업데이트', async () => {
  await nav(page, '홈'); await page.getByRole('button', { name: '이미 양치했어요' }).click(); await sleep(1000)
  before = await readDb(page)
  sh(`am force-stop ${PKG}`); adb('install', '-r', upgradeApk)
  const code = sh(`dumpsys package ${PKG} | grep -m1 versionCode`).trim()
  await sleep(5000)
  // 덮어 설치 직후에는 이전 버전의 연결이 잠시 남아 있을 수 있어 새 화면에 연결될 때까지 다시 시도한다.
  page = await until(() => restart(), 120_000, 3000)
  if (!page) throw new Error('업데이트한 앱의 화면에 연결하지 못함')
  check('버전 1 → 2 덮어 설치 후 모든 데이터 동일', JSON.stringify(await readDb(page)) === JSON.stringify(before) && code.includes('versionCode=2'), code)
  check('업데이트 후 화면에도 표시', await page.getByText('오늘의 양치를 마쳤어요').isVisible())
})
await step('큰 글씨', async () => {
  sh('settings put system font_scale 2.0'); page = await restart(); const bad = []
  for (const [name, path] of [['기록', '/record'], ['촬영', '/check'], ['건강', '/health'], ['우리집', '/ourhome'], ['홈', '/']]) { await nav(page, name); await at(page, path); await sleep(500); const bar = await navRect(page); if (!bar.ok) bad.push(`${name} ${JSON.stringify(bar)}`) }
  await logShot('11-large-text')
  check('시스템 글자 크기 200%에서 탭 5개 화면이 넘치지 않음', bad.length === 0, bad.join(' / '))
  sh('settings put system font_scale 1.0')
})
await step('화면 회전', async () => {
  page = await restart(); await nav(page, '우리집'); await at(page, '/ourhome'); sh('settings put system accelerometer_rotation 0; settings put system user_rotation 1'); await sleep(3000)
  const turned = await page.evaluate(() => innerWidth > innerHeight), bar = await navRect(page); await logShot('12-landscape')
  sh('settings put system user_rotation 0'); await sleep(3000)
  check('가로로 돌렸다 돌아와도 같은 화면·탭바 유지', turned && bar.ok && page.url().includes('/ourhome') && (await navRect(page)).ok, JSON.stringify(bar))
})
await step('오프라인', async () => {
  sh('cmd connectivity airplane-mode enable'); await sleep(2000)
  page = await restart(); await nav(page, '건강'); await page.getByText('매일 2분, 양치가 되는 시간').waitFor(); await nav(page, '기록'); await at(page, '/record')
  check('비행기 모드에서 실행·이동·조회', true)
  sh('cmd connectivity airplane-mode disable')
})
await step('홈에서 뒤로 가기', async () => {
  page = await restart(); await sleep(1000); sh('input keyevent 4')
  check('홈에서 뒤로 가기: 앱이 내려감', await until(() => !top().includes(PKG)))
})
await step('재부팅', async () => {
  // 강제 종료 직후 재부팅하면 Android가 '중지된 앱'으로 기억해 부팅 신호를 보내지 않는다. 보통 사용할 때처럼 앱을 열어 둔 뒤 재부팅한다.
  const count = () => (sh('dumpsys alarm').match(new RegExp(`(RTC_WAKEUP|RTC) #\\d+: Alarm\\{[^}]*${PKG}`, 'g')) ?? []).length
  launch(); await sleep(45_000); console.log(`재부팅 전 예약 ${count()}개,`, sh(`dumpsys package ${PKG} | grep -m1 -o "stopped=[a-z]*" || true`).trim())
  sh('am force-stop com.android.camera2'); sh('sync'); adb('reboot'); await sleep(20_000); adb('wait-for-device')
  await until(() => sh('getprop sys.boot_completed').trim() === '1', 5 * 60_000, 4000); await sleep(45_000)
  sh('input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard || true')
  const alarms = await until(() => { const n = (sh('dumpsys alarm').match(new RegExp(`(RTC_WAKEUP|RTC) #\\d+: Alarm\\{[^}]*${PKG}`, 'g')) ?? []).length; return n >= 28 && n }, 90_000, 5000)
  console.log(`재부팅 뒤 예약 ${count()}개,`, sh(`dumpsys package ${PKG} | grep -m1 -o "stopped=[a-z]*" || true`).trim()); if (!alarms) console.log(adb('logcat', '-d').split('\n').filter((l) => /BOOT_COMPLETED|LocalNotif|pawsmile/i.test(l)).slice(-25).map((l) => l.slice(0, 260)).join('\n'))
  check('재부팅 뒤 앱을 열지 않아도 알림 예약이 유지됨', alarms >= 28, `${alarms ?? 0}개`)
})
const crashes = () => adb('logcat', '-d', '-s', 'AndroidRuntime:E').split('\n').filter((l) => l.includes(`Process: ${PKG}`))
check('디버그 앱 비정상 종료 없음', crashes().length === 0)

if (results.filter((r) => !r.ok).length > 6) { writeFileSync(`${OUT}/logcat.txt`, adb('logcat', '-d')); process.exit(1) }

// 출시 빌드는 코드 축소(R8)를 거치고 웹 디버깅이 막혀 있어, 사람처럼 화면만 보고 조작한다.
await step('출시 빌드', async () => {
  adb('uninstall', PKG); adb('install', releaseApk); adb('logcat', '-c'); launch()
  await tapUi(/text="건너뛰기"/, 40_000); await until(() => /양치 시작하기/.test(ui())); await sleep(1000); shot('08-release-home')
  await until(() => { const spot = node(ui(), /text="이미 양치했어요"/); if (!spot || spot.y > 2000) sh('input swipe 500 1500 500 900 300'); return spot && spot.y <= 2000 })
  await tapUi(/text="이미 양치했어요"/); check('출시 빌드(R8)에서 기록', await until(() => /오늘의 양치를 마쳤어요/.test(ui()), 60_000))
  sh(`am force-stop ${PKG}`); launch(); await until(() => /오늘도 함께해요|하루를 함께해요/.test(ui()), 60_000) // 화면이 그려지기 전에 쓸어 올리면 눌림으로 처리된다
  check('출시 빌드: 재실행 후 기록 유지', await until(() => { if (/오늘의 양치를 마쳤어요/.test(ui())) return true; sh('input swipe 60 1500 60 900 600') }, 60_000))
  await tapUi(/text="우리집"/); await tapUi(/(text|content-desc)="설정"/)
  const row = await until(() => node(ui(), /text="양치 알림"/), 60_000)
  const width = Number(sh('wm size').match(/(\d+)x/)[1])
  // 스위치는 글자 줄의 오른쪽 끝에 있다. 화면이 늦게 그려져 눌림이 사라질 수 있으므로 권한 창이 뜰 때까지 다시 누른다.
  const allow = await until(async () => { sh(`input tap ${Math.round(width * 0.87)} ${row.y + 20}`); await sleep(4000); return node(ui(), /permission_allow_button"/) }, 120_000)
  if (!allow) throw new Error('알림 권한 창이 뜨지 않음')
  sh(`input tap ${allow.x} ${allow.y}`); await sleep(3000)
  const n = (sh('dumpsys alarm').match(new RegExp(`Alarm\\{[^}]*${PKG}`, 'g')) ?? []).length
  check('출시 빌드에서도 알림 플러그인 동작', n > 0, `예약 ${n}개`); shot('09-release-settings')
  check('출시 앱 비정상 종료 없음', crashes().length === 0)
})
await step('응답 지연', async () => {
  // 첫 설치 직후에는 2코어 에뮬레이터의 시스템 작업이 겹쳐 지연될 수 있어, 안정된 뒤의 실행 시간을 함께 남긴다.
  const times = []
  for (let i = 0; i < 5; i += 1) { sh(`am force-stop ${PKG}`); await sleep(3000); times.push(Number(launch().match(/TotalTime: (\d+)/)?.[1])); await sleep(3000) }
  console.log(`출시 앱 실행 시간(ms): ${times.join(', ')}`)
  console.log(sh(`dumpsys meminfo ${PKG} | grep -m1 "TOTAL PSS" || true`).trim())
  check('응답 지연(ANR) 창 없음', notResponding === 0, `${notResponding}회, 실행 시간 ${times.join('/')}ms`)
})

writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2))
writeFileSync(`${OUT}/logcat.txt`, adb('logcat', '-d'))
const failed = results.filter((r) => !r.ok)
console.log(`\n기기 시험 ${results.length - failed.length}/${results.length} 통과`)
await device.close()
process.exit(failed.length ? 1 : 0)
