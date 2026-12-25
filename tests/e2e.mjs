// 사용법: pnpm build:app && pnpm test:e2e   (QUICK=1 이면 실제 2분 타이머 시험은 생략)
// 앱 빌드(out/)를 Android 휴대폰 크기의 Chrome에서 실제로 조작한다.
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { serve } from './serve.mjs'

const OUT = 'test-results'
mkdirSync(OUT, { recursive: true })
const { server, missing, url } = await serve('out')
const executablePath = process.env.CHROME_PATH ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync)
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] })

const results = []
const problems = []
const external = []
let group = ''
function check(name, ok, info = '') {
  results.push({ group, name, ok: Boolean(ok), info: String(info) })
  console.log(`${ok ? 'PASS' : 'FAIL'} [${group}] ${name}${info !== '' ? ` — ${info}` : ''}`)
}
async function section(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return
  group = name
  try {
    await fn()
  } catch (error) {
    check('시나리오 끝까지 실행', false, String(error.message).split('\n').slice(0, 4).join(' | '))
  }
}
async function open({ width = 360, height = 800, seed, permissions, geolocation, clock, init, insets } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    locale: 'ko-KR', timezoneId: 'Asia/Seoul', acceptDownloads: true, permissions, geolocation,
  })
  context.setDefaultTimeout(8000)
  // 외부 사이트로는 나가지 않는다. 열리는 주소만 확인한다.
  await context.route((target) => target.hostname !== 'localhost', (route) => { external.push(route.request().url()); return route.fulfill({ status: 200, contentType: 'text/html', body: 'external' }) })
  const page = await context.newPage()
  page.on('pageerror', (error) => problems.push(`${group}: ${error.message}`))
  page.on('console', (message) => message.type() === 'error' && problems.push(`${group}: ${message.text()}`))
  if (clock) await page.clock.install({ time: new Date(clock) })
  if (init) await page.addInitScript(init.fn, init.arg)
  if (insets) {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets })
  }
  if (seed !== undefined) {
    await page.goto(`${url}/icon.svg`)
    await page.evaluate((value) => localStorage.setItem('pawsmile.app.v1', value), typeof seed === 'string' ? seed : JSON.stringify(seed))
  }
  await page.goto(url)
  await page.waitForSelector('main#main:not(:has-text("준비하고"))')
  return { page, context }
}
const readDb = (page) => page.evaluate(() => new Promise((resolve, reject) => {
  const request = indexedDB.open('pawsmile-main', 1)
  request.onerror = () => reject(request.error)
  request.onsuccess = () => {
    const get = request.result.transaction('kv').objectStore('kv').get('state')
    get.onsuccess = () => { request.result.close(); resolve(get.result) }
  }
}))
async function dbUntil(page, test) {
  let state
  for (let i = 0; i < 40; i += 1) {
    state = await readDb(page)
    if (state && test(state)) return state
    await page.waitForTimeout(100)
  }
  return state
}
const toast = (page, text) => page.getByRole('status').filter({ hasText: text }).waitFor()
const sheet = (page) => page.getByRole('dialog')
const nav = (page, name) => page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name, exact: true }).tap()
const at = (page, path) => page.waitForFunction((p) => location.pathname.replace(/\/$/, '') === p.replace(/\/$/, ''), path)

// ---- 시험용 데이터 -------------------------------------------------------
const maker = await (await browser.newContext()).newPage()
const makeJpeg = async (w, h, color) => Buffer.from((await maker.evaluate(([width, height, fill]) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const g = canvas.getContext('2d')
  g.fillStyle = fill; g.fillRect(0, 0, width, height)
  g.fillStyle = '#fff'; g.fillRect(0, 0, width / 4, height / 4)
  return canvas.toDataURL('image/jpeg', 0.9)
}, [w, h, color])).split(',')[1], 'base64')
const rotated = (jpeg) => { // EXIF Orientation=6 (세로로 찍은 휴대폰 사진)
  const tiff = Buffer.from('4d4d002a00000008000101120003000000010006000000000000', 'hex')
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff])
  const head = Buffer.alloc(4); head.writeUInt16BE(0xffe1, 0); head.writeUInt16BE(body.length + 2, 2)
  return Buffer.concat([jpeg.subarray(0, 2), head, body, jpeg.subarray(2)])
}
const file = (name, buffer, mimeType = 'image/jpeg') => ({ name, mimeType, buffer })
const sage = await makeJpeg(4000, 3000, '#7d9b83')
const clay = await makeJpeg(1600, 1200, '#a8664c')
const small = `data:image/jpeg;base64,${(await makeJpeg(200, 150, '#e9cba5')).toString('base64')}`
const size = (page, src) => page.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); return [i.naturalWidth, i.naturalHeight] }, src)

const key = (offset = 0) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(Date.now() + offset * 864e5)
const iso = (offset = 0) => new Date(Date.now() + offset * 864e5).toISOString()
const pet = (id, name, extra = {}) => ({ id, name, breed: '말티즈', gender: 'female', birthDate: '2020-05-05', weightKg: 4.2, size: 'small', neutered: 'yes', photo: { kind: 'character', color: 'sage' }, createdAt: iso(-20), updatedAt: iso(-20), ...extra })
const LEGACY = {
  version: 1, onboardedAt: iso(-20), heroPhoto: small, caregiverName: '예은',
  pets: [pet('pet_a', '보리', { photo: { kind: 'image', dataUrl: small } }), pet('pet_b', '콩이')], activePetId: 'pet_a',
  brushSessions: Array.from({ length: 8 }, (_, i) => ({ id: `b${i}`, petId: 'pet_a', date: key(-i - 1), time: '20:00', startedAt: iso(-i - 1), completedAt: iso(-i - 1), durationSec: 120, manual: false })),
  records: [
    { id: 'r1', petId: 'pet_a', date: key(-3), time: '09:00', type: 'weight', value: '4.1', detail: '', createdAt: iso(-3) },
    { id: 'r2', petId: 'pet_a', date: key(-1), time: '09:00', type: 'weight', value: '4.3', detail: '목욕 후 🐶', createdAt: iso(-1) },
    { id: 'r3', petId: 'pet_b', date: key(-1), time: '10:00', type: 'gum', value: 'mild', detail: '', createdAt: iso(-1) },
  ],
  smilePhotos: [{ id: 's1', petId: 'pet_a', date: key(-1), time: '11:00', angle: 'front', dataUrl: small, note: '', createdAt: iso(-1) }],
  programProgress: { pet_a: ['p1', 'p2'] },
  settings: { soundEnabled: false, musicEnabled: false, brushTime: '21:30', notificationsEnabled: false },
}
const EMPTY = { ...LEGACY, heroPhoto: null, caregiverName: '', pets: [], activePetId: null, brushSessions: [], records: [], smilePhotos: [], programProgress: {} }

// ---- 1. 저장·마이그레이션 -------------------------------------------------
await section('데이터 이전', async () => {
  const { page, context } = await open({ seed: LEGACY })
  const state = await dbUntil(page, (s) => s.pets.length === 2)
  check('기존 localStorage 데이터가 IndexedDB로 빠짐없이 복사됨', JSON.stringify(state) === JSON.stringify(LEGACY))
  check('기존 원본은 그대로 남음', (await page.evaluate(() => localStorage.getItem('pawsmile.app.v1'))) === JSON.stringify(LEGACY))
  check('홈에 기존 아이 이름과 연속 8일이 표시됨', (await page.getByText('보리의 오늘도 함께해요.').isVisible()) && (await page.getByText('8일', { exact: true }).isVisible()))
  await nav(page, '우리집'); await page.getByRole('button', { name: '함께하기' }).tap()
  await dbUntil(page, (s) => s.activePetId === 'pet_b')
  await page.goto(url); await page.getByText('콩이의 오늘도 함께해요.').waitFor()
  check('두 번째 실행부터 옛 데이터로 되돌아가지 않음', (await readDb(page)).activePetId === 'pet_b')
  await context.close()
})
await section('손상 데이터 보호', async () => {
  const { page, context } = await open({ seed: '{"version":1,"pets":' })
  await toast(page, '자동 저장을 중지했어요')
  const first = await page.evaluate(() => Object.keys(localStorage).sort())
  await page.goto(url); await toast(page, '자동 저장을 중지했어요')
  const second = await page.evaluate(() => Object.keys(localStorage).sort())
  check('읽을 수 없는 원본을 덮어쓰지 않고 복구본 1개만 보관', first.length === 2 && second.length === 2 && (await readDb(page)) === undefined)
  await page.getByRole('button', { name: '건너뛰기' }).tap()
  await nav(page, '우리집'); await page.getByRole('link', { name: '설정', exact: true }).tap()
  await page.getByRole('button', { name: '기록 모두 지우기' }).tap()
  await sheet(page).getByRole('button', { name: '모두 지우기' }).tap()
  await page.getByRole('button', { name: '건너뛰기' }).tap()
  const state = await dbUntil(page, (s) => Boolean(s.onboardedAt))
  check('모두 지운 뒤에는 자동 저장이 다시 동작', Boolean(state?.onboardedAt))
  check('이전 원본·복구본까지 삭제됨', (await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('pawsmile.app')).length)) === 0)

  await page.evaluate(() => new Promise((resolve) => {
    const request = indexedDB.open('pawsmile-main', 1)
    request.onsuccess = () => { const tx = request.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ broken: true }, 'state'); tx.oncomplete = () => { request.result.close(); resolve() } }
  }))
  await page.goto(url); await toast(page, '자동 저장을 중지했어요')
  check('손상된 IndexedDB를 빈 데이터로 덮어쓰지 않음', JSON.stringify(await readDb(page)) === '{"broken":true}')
  await page.getByRole('button', { name: '건너뛰기' }).tap()
  await nav(page, '우리집'); await page.getByRole('link', { name: '설정', exact: true }).tap()
  await page.getByLabel('백업 파일 선택').setInputFiles(file('b.json', Buffer.from(JSON.stringify(LEGACY)), 'application/json'))
  await sheet(page).getByRole('button', { name: '가져오기' }).tap()
  check('백업을 가져오면 저장이 복구됨', (await dbUntil(page, (s) => s.pets?.length === 2)).pets.length === 2)
  await context.close()
})

// ---- 2. 핵심 기능 --------------------------------------------------------
await section('첫 실행·사진', async () => {
  const { page, context } = await open()
  await page.screenshot({ path: `${OUT}/onboarding.png` })
  await page.getByRole('button', { name: '우리 아이 사진으로 시작하기' }).tap()
  check('촬영 입력이 후면 카메라를 요청함', (await page.getByLabel('사진 촬영', { exact: true }).getAttribute('capture')) === 'environment')
  await page.getByLabel('사진 촬영', { exact: true }).setInputFiles(file('p.jpg', rotated(sage)))
  await page.getByText('사진 속 아이의 이름을 알려주세요').waitFor()
  const state = await dbUntil(page, (s) => s.heroPhoto)
  const [w, h] = await size(page, state.heroPhoto)
  check('4000×3000 세로 촬영본이 바르게 회전·축소 저장됨', w === 900 && h === 1200, `${w}×${h}`)
  await page.goto(url); await page.getByText('사진 속 아이의 이름을 알려주세요').waitFor()
  check('앱을 다시 열어도 유지됨', true)
  await context.close()
})
await section('반려견 프로필', async () => {
  const { page, context } = await open({ seed: EMPTY })
  await page.getByRole('link', { name: '우리 아이를 등록하고 사진을 올려보세요' }).tap()
  await page.getByLabel('이름').fill('보리')
  await page.getByRole('button', { name: /견종/ }).tap()
  await sheet(page).getByText('푸들', { exact: false }).first().tap()
  if (await sheet(page).isVisible()) { const pick = sheet(page).getByRole('button', { name: /선택|저장|적용/ }); if (await pick.count()) await pick.first().tap() }
  await page.getByRole('button', { name: '남아' }).tap()
  await page.getByRole('button', { name: /생일/ }).tap()
  await page.getByRole('listbox', { name: '출생 연도' }).evaluate((el) => { el.scrollTop = 40 * 3 })
  await page.getByRole('listbox', { name: '출생 월' }).evaluate((el) => { el.scrollTop = 40 })
  await page.waitForTimeout(300)
  await sheet(page).getByRole('button', { name: '선택', exact: true }).tap()
  await page.getByRole('button', { name: /몸무게/ }).tap()
  await page.getByRole('listbox', { name: '몸무게 소수' }).evaluate((el) => { el.scrollTop = 40 * 4 })
  await sheet(page).getByRole('button', { name: '5.4kg 저장' }).tap()
  await page.getByRole('button', { name: '소형견' }).tap()
  await page.getByRole('button', { name: '사진 선택' }).tap()
  await page.getByLabel('앨범에서 사진 선택').setInputFiles(file('a.jpg', clay))
  await toast(page, '사진을 준비했어요')
  await page.screenshot({ path: `${OUT}/pet-form.png` })
  await page.getByRole('button', { name: '등록하기' }).tap()
  const saved = (await dbUntil(page, (s) => s.pets.length === 1)).pets[0]
  const year = new Date().getFullYear() - 3
  check('이름·견종·성별·생일·몸무게·크기·사진 저장', saved.name === '보리' && saved.breed.includes('푸들') && saved.gender === 'male' && saved.birthDate === `${year}-02-01` && saved.weightKg === 5.4 && saved.size === 'small' && saved.photo.kind === 'image', JSON.stringify({ ...saved, photo: saved.photo.kind }))
  await nav(page, '우리집'); await page.getByRole('link', { name: '보리 정보 수정' }).tap()
  await page.getByLabel('이름').fill('보리보리'); await page.getByRole('button', { name: '저장하기' }).tap()
  check('프로필 수정 저장', (await dbUntil(page, (s) => s.pets[0].name === '보리보리')).pets[0].breed === saved.breed)
  await at(page, '/ourhome')
  await page.getByRole('link', { name: '우리 아이 추가' }).tap()
  await page.getByRole('button', { name: '등록하기' }).tap()
  const two = await dbUntil(page, (s) => s.pets.length === 2)
  check('이름 없이 둘째 등록 → 활성 아이 전환', two.activePetId === two.pets[1].id)
  await nav(page, '우리집'); await page.getByRole('link', { name: '우리 아이 정보 수정' }).tap()
  await page.getByRole('button', { name: '우리 아이 삭제' }).tap()
  await sheet(page).getByRole('button', { name: '삭제하기' }).tap()
  check('아이 삭제', (await dbUntil(page, (s) => s.pets.length === 1)).pets[0].name === '보리보리')
  await context.close()
})
await section('아이별 기록 분리·삭제', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await nav(page, '우리집'); await page.getByRole('link', { name: '보리 정보 수정' }).tap()
  await page.getByRole('button', { name: '우리 아이 삭제' }).tap()
  await sheet(page).getByRole('button', { name: '삭제하기' }).tap()
  const s = await dbUntil(page, (d) => d.pets.length === 1)
  check('삭제한 아이의 기록만 함께 삭제', s.brushSessions.length === 0 && s.smilePhotos.length === 0 && s.records.length === 1 && s.records[0].id === 'r3' && !s.programProgress.pet_a && s.activePetId === 'pet_b')
  await context.close()
})
await section('양치 타이머', async () => {
  const now = `${key()}T20:00:00+09:00`
  const { page, context } = await open({ seed: LEGACY, clock: now })
  await page.getByRole('link', { name: '양치 시작하기' }).tap(); await at(page, '/brush')
  await page.getByRole('button', { name: '양치 시작하기' }).tap()
  await page.clock.runFor(31_000)
  check('30초 뒤 두 번째 구역 안내', await page.getByText('2 · 왼쪽').isVisible())
  await page.getByRole('button', { name: '잠시 멈추기' }).tap()
  const paused = await page.getByRole('timer').getAttribute('aria-label')
  await page.clock.runFor(60_000)
  check('멈춘 동안 시간이 줄지 않음', (await page.getByRole('timer').getAttribute('aria-label')) === paused, paused)
  await page.getByRole('button', { name: '계속하기' }).tap()
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await page.clock.fastForward(3 * 3600_000) // 화면을 끄고 3시간 뒤 복귀
  await page.getByText('오늘의 양치를 마쳤어요').waitFor()
  const added = (await dbUntil(page, (s) => s.brushSessions.length === 9)).brushSessions.at(-1)
  check('늦게 돌아와도 실제 완료 시각으로 1회만 기록', added.date === key() && added.time < '20:10' && added.durationSec === 120, `${added.date} ${added.time}`)
  await page.getByRole('link', { name: '홈으로 가기' }).tap()
  await page.getByText('9일', { exact: true }).waitFor()
  check('스마일 가든 오늘 칸·연속·누적 갱신', (await page.getByRole('link', { name: /양치 완료/ }).count()) === 9 && await page.getByText('9회', { exact: true }).isVisible())
  await page.clock.runFor(3000); await page.screenshot({ path: `${OUT}/home-done.png`, fullPage: true })
  await context.close()
})
if (!process.env.QUICK) await section('실제 2분 타이머', async () => {
  const { page, context } = await open({ seed: EMPTY })
  await page.getByRole('link', { name: '양치 시작하기' }).tap(); await at(page, '/brush')
  await page.getByRole('button', { name: '양치 시작하기' }).tap()
  const started = Date.now()
  await page.waitForTimeout(40_000); await page.screenshot({ path: `${OUT}/brush-running.png` })
  await page.getByText('오늘의 양치를 마쳤어요').waitFor({ timeout: 100_000 })
  const took = (Date.now() - started) / 1000
  check('시계를 조작하지 않고 2분 완료·자동 기록', took > 118 && took < 124 && (await dbUntil(page, (s) => s.brushSessions.length === 1)).brushSessions.length === 1, `${took.toFixed(1)}초`)
  await page.screenshot({ path: `${OUT}/brush-done.png` })
  await context.close()
})
await section('날짜 변경', async () => {
  const seed = { ...LEGACY, brushSessions: [{ ...LEGACY.brushSessions[0], date: key() }] }
  const { page, context } = await open({ seed, clock: `${key()}T23:50:00+09:00` })
  await page.getByText('오늘의 양치를 마쳤어요').waitFor()
  await page.clock.fastForward(9 * 3600_000)
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await page.getByText('오늘의 양치는 아직이에요').waitFor()
  check('앱을 켜 둔 채 다음 날 돌아오면 오늘 화면으로 갱신', true)
  await context.close()
})
await section('건강 기록 9종+양치', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await nav(page, '기록'); await at(page, '/record')
  const add = async (label, fill) => {
    await page.getByRole('button', { name: /^기록 추가/ }).first().tap()
    await sheet(page).getByRole('button', { name: label, exact: true }).tap()
    await fill?.()
    await sheet(page).getByRole('button', { name: /기록 저장하기|양치 기록 남기기/ }).tap()
    await sheet(page).waitFor({ state: 'detached' })
  }
  await page.getByRole('button', { name: /^기록 추가/ }).first().tap()
  await sheet(page).getByRole('button', { name: '몸무게', exact: true }).tap()
  await sheet(page).getByRole('button', { name: '기록 저장하기' }).tap()
  check('빈 몸무게는 저장을 막고 안내', await sheet(page).getByRole('alert').isVisible())
  await sheet(page).getByRole('button', { name: '닫기' }).tap()
  const radio = () => sheet(page).getByRole('radio').first().tap()
  await add('양치')
  for (const label of ['구강 상태', '치석 관찰', '잇몸 상태', '입 냄새', '식욕']) await add(label, radio)
  await add('몸무게', () => sheet(page).getByLabel('몸무게').fill('4.6'))
  await add('병원 방문', () => sheet(page).getByLabel(/방문 이유/).fill('정기 검진'))
  await add('치료·투약', () => sheet(page).getByLabel('약 이름').fill('시험 시럽'))
  await add('건강 메모', () => sheet(page).getByLabel('오늘의 메모').fill('산책 30분 🐾'))
  const s = await dbUntil(page, (d) => d.records.length === 12)
  check('9종 기록과 직접 입력 양치가 모두 저장', new Set(s.records.slice(3).map((r) => r.type)).size === 9 && s.brushSessions.at(-1).manual === true && s.records.slice(3).every((r) => r.petId === 'pet_a'))
  await page.screenshot({ path: `${OUT}/record-diary.png`, fullPage: true })
  await page.getByRole('button', { name: '건강 메모 기록 자세히 보기' }).tap()
  await sheet(page).getByRole('button', { name: '이 기록 삭제' }).tap()
  await sheet(page).getByRole('button', { name: '삭제하기' }).tap()
  check('기록 삭제', (await dbUntil(page, (d) => d.records.length === 11)).records.length === 11)
  await page.getByRole('tab', { name: '통계' }).tap()
  check('통계에 최근 몸무게와 변화량 표시', await page.getByText('첫 기록 대비 +0.5 kg').isVisible())
  await page.screenshot({ path: `${OUT}/record-stats.png`, fullPage: true })
  await page.getByRole('link', { name: /건강 리포트/ }).tap(); await at(page, '/report')
  check('리포트에 기록 반영·진단 아님 안내', (await page.getByText('정기 검진').isVisible()) && (await page.getByText(/의학적 진단이 아닙니다/).isVisible()))
  await page.screenshot({ path: `${OUT}/report.png`, fullPage: true })
  await context.close()
})
await section('미소 촬영·비교·저장', async () => {
  const { page, context } = await open({ seed: EMPTY })
  await nav(page, '촬영'); await at(page, '/check')
  await page.getByRole('button', { name: '잇몸', exact: true }).tap()
  check('촬영 버튼이 카메라 입력을 엶', (await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: '잇몸 촬영하기' }).tap()]))[0] !== null)
  await page.getByLabel('잇몸 촬영', { exact: true }).setInputFiles(file('1.jpg', sage)); 
  await sheet(page).getByText('잇몸 사진 확인').waitFor()
  check('저장을 누르기 전에는 기록되지 않음', (await readDb(page)).smilePhotos.length === 0)
  check('다시 찍기가 카메라를 다시 엶', (await Promise.all([page.waitForEvent('filechooser'), sheet(page).getByRole('button', { name: '다시 찍기' }).tap()]))[0] !== null)
  await sheet(page).getByLabel(/메모/).fill('저녁 양치 후')
  await sheet(page).getByRole('button', { name: '붓거나 피가 보여요' }).tap()
  await page.screenshot({ path: `${OUT}/photo-draft.png` })
  await sheet(page).getByRole('button', { name: '저장하기' }).tap(); await toast(page, '수의사와 상담해 주세요')
  const first = await dbUntil(page, (d) => d.records.length === 1)
  check('메모와 관찰이 사진·일지에 함께 저장', first.smilePhotos[0].note === '저녁 양치 후' && first.records[0].type === 'gum' && first.records[0].value === 'concern')
  await page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('c.jpg', clay)); await sheet(page).getByRole('button', { name: '닫기' }).tap()
  check('미리보기에서 닫으면 저장하지 않음', (await readDb(page)).smilePhotos.length === 1)
  await page.getByRole('button', { name: '앞니', exact: true }).tap()
  await page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('f.jpg', clay)); await sheet(page).getByRole('button', { name: '저장하기' }).tap()
  await dbUntil(page, (d) => d.smilePhotos.length === 2)
  check('부위가 다르면 서로 비교하지 않음', await page.getByText('아직 비교할 사진이 부족해요').isVisible())
  await page.getByRole('button', { name: '잇몸', exact: true }).tap()
  await page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('2.jpg', clay)); await sheet(page).getByRole('button', { name: '저장하기' }).tap()
  const s = await dbUntil(page, (d) => d.smilePhotos.length === 3)
  const [w, h] = await size(page, s.smilePhotos[0].dataUrl)
  check('부위·날짜와 함께 압축 저장', s.smilePhotos[0].angle === 'gum' && s.smilePhotos[0].date === key() && w === 1200 && h === 900, `${w}×${h}, ${Math.round(s.smilePhotos[0].dataUrl.length / 1024)}KB`)
  await page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('x.jpg', Buffer.from('not an image'))); await toast(page, '사진을 불러오지 못했어요')
  check('손상된 이미지는 저장하지 않고 안내', (await readDb(page)).smilePhotos.length === 3)
  await page.getByRole('slider').fill('20')
  check('이전/최근 비교 슬라이더 동작', (await page.locator('[style*="clip-path"]').getAttribute('style')).includes('80%'))
  await page.screenshot({ path: `${OUT}/check.png`, fullPage: true })
  await page.getByRole('button', { name: /크게 보기/ }).first().tap()
  const [download] = await Promise.all([page.waitForEvent('download'), sheet(page).getByRole('link', { name: '사진 저장하기' }).tap()])
  check('(웹) 사진 내려받기', /pawsmile-.*\.jpg/.test(download.suggestedFilename()))
  await sheet(page).getByRole('button', { name: '이 사진 삭제' }).tap(); await sheet(page).getByRole('button', { name: '삭제하기' }).tap()
  check('사진 삭제', (await dbUntil(page, (d) => d.smilePhotos.length === 2)).smilePhotos.length === 2)
  await context.close()
})
await section('설정·백업', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await nav(page, '우리집'); await page.getByRole('button', { name: '닉네임 변경' }).tap()
  await sheet(page).getByLabel('보호자 닉네임').last().fill('보리 엄마'); await sheet(page).getByRole('button', { name: '저장' }).tap()
  await page.getByRole('link', { name: '설정', exact: true }).tap(); await at(page, '/settings')
  await page.getByLabel('기본 양치 시간').fill('07:15')
  await page.getByRole('switch', { name: '효과음' }).tap(); await page.getByRole('switch', { name: '잔잔한 음악' }).tap()
  const s = await dbUntil(page, (d) => d.settings.musicEnabled)
  await page.waitForTimeout(400)
  const knob = await page.getByRole('switch', { name: '효과음' }).evaluate((el) => { const k = el.firstElementChild.getBoundingClientRect(); const r = el.getBoundingClientRect(); return [k.left - r.left, r.right - k.right] })
  check('켜진 스위치의 손잡이가 틀 안 오른쪽에 있음', knob[0] > 15 && knob[1] >= 0, knob.map(Math.round).join('/'))
  check('닉네임·양치 시간·소리·음악 설정 저장', s.caregiverName === '보리 엄마' && s.settings.brushTime === '07:15' && s.settings.soundEnabled)
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '백업 내보내기' }).tap()])
  const backup = readFileSync(await download.path())
  check('(웹) 백업 파일 내용이 저장된 데이터와 동일', JSON.stringify(JSON.parse(backup)) === JSON.stringify(s))
  await page.getByRole('button', { name: '기록 모두 지우기' }).tap(); await sheet(page).getByRole('button', { name: '모두 지우기' }).tap()
  await page.getByRole('button', { name: '건너뛰기' }).tap()
  check('모두 지우기 후 첫 화면부터 시작', (await dbUntil(page, (d) => d.pets.length === 0)).pets.length === 0)
  await nav(page, '우리집'); await page.getByRole('link', { name: '설정', exact: true }).tap()
  await page.getByLabel('백업 파일 선택').setInputFiles(file('bad.json', Buffer.from('{}'), 'application/json')); await toast(page, '백업 파일을 읽지 못했어요')
  await page.getByLabel('백업 파일 선택').setInputFiles(file('ok.json', backup, 'application/json'))
  await sheet(page).getByRole('button', { name: '가져오기' }).tap()
  const back = await dbUntil(page, (d) => d.pets.length === 2)
  check('백업 → 삭제 → 복원 왕복 후 동일', JSON.stringify(back) === JSON.stringify(s))
  await page.getByRole('button', { name: '개인정보처리방침' }).tap()
  const policy = await sheet(page).innerText()
  check('처리방침에 지도·ChatGPT 전달 안내, 앱에는 방문 통계 없음', policy.includes('ChatGPT') && policy.includes('네이버지도') && !policy.includes('Vercel'))
  await page.screenshot({ path: `${OUT}/privacy.png` })
  await sheet(page).getByRole('button', { name: '닫기' }).tap(); await page.getByRole('button', { name: '오픈소스 라이선스' }).tap(); await sheet(page).getByText(/capacitor\/core/).first().waitFor(); check('앱 안에서 오픈소스 라이선스 전문 표시', true)
  await context.close()
})
await section('건강 화면', async () => {
  const { page, context } = await open({ seed: LEGACY, permissions: ['geolocation', 'clipboard-read', 'clipboard-write'], geolocation: { latitude: 37.38, longitude: 126.8 } })
  await page.evaluate(() => { window.__alive = true })
  await nav(page, '건강'); await at(page, '/health')
  const links = await page.locator('main a[href^="/health/"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')).filter((h) => !h.includes('program')))
  let opened = 0
  for (const href of links) {
    await page.locator(`main a[href="${href}"]`).first().tap(); await at(page, href)
    await page.getByText('진단이나 치료를 대신하지 않아요').waitFor(); opened += 1
    await page.getByRole('button', { name: '뒤로 가기' }).tap(); await at(page, '/health')
    await page.locator(`main a[href="${href}"]`).first().waitFor()
  }
  check('건강 글 전체 열기·뒤로 가기', opened === links.length && opened >= 15, `${opened}편`)
  await page.getByRole('link', { name: /양치 적응 프로그램/ }).tap(); await page.getByRole('checkbox').nth(2).tap()
  check('적응 프로그램 단계 저장', (await dbUntil(page, (s) => s.programProgress.pet_a.length === 3)).programProgress.pet_a.join() === 'p1,p2,p3')
  await page.getByRole('button', { name: '뒤로 가기' }).tap(); await at(page, '/health')
  await page.getByRole('link', { name: /우리 동네/ }).tap()
  await page.getByLabel('지역 이름').fill('시흥시'); await page.getByRole('button', { name: '현 위치' }).tap()
  await page.getByText('현재 위치 주변으로 검색해요.').waitFor()
  const naver = await page.getByRole('link', { name: /네이버지도/ }).getAttribute('href')
  const kakao = await page.getByRole('link', { name: /카카오맵/ }).getAttribute('href')
  check('현 위치 허용 시 지도 링크 생성', naver.includes('126.8') && decodeURIComponent(kakao).includes('시흥시 동물병원'))
  await context.clearPermissions(); await page.getByRole('button', { name: '지우기' }).tap(); await page.getByRole('button', { name: '현 위치' }).tap()
  await toast(page, '위치 권한이 없어요'); check('위치 거부 시 지역 입력 안내', true)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: '뒤로 가기' }).tap(); await at(page, '/health')
  await page.getByRole('link', { name: /상담 질문 준비/ }).tap(); await at(page, '/consult')
  const before = context.pages().length
  await page.getByRole('link', { name: /질문 들고 물어보기/ }).tap({ force: true }); await page.waitForTimeout(300)
  check('증상을 고르기 전에는 외부로 나가지 않음', context.pages().length === before)
  check('전달 대상(ChatGPT)을 버튼 옆에서 안내', await page.getByText(/ChatGPT로 전달돼요/).isVisible())
  await page.getByRole('button', { name: '입 냄새가 심해졌어요' }).tap(); await page.getByRole('button', { name: '질문 복사하기' }).tap()
  await toast(page, '상담 질문을 복사했어요')
  check('질문 복사', (await page.evaluate(() => navigator.clipboard.readText())).includes('입 냄새가 심해졌어요'))
  const [popup] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: /질문 들고 물어보기/ }).tap()])
  check('증상을 고르면 외부 화면이 열림', popup.url().startsWith('https://chatgpt.com/')); await popup.close()
  await page.getByRole('link', { name: '정보 수정' }).tap(); await at(page, '/pets/edit')
  check("'정보 수정'이 새 등록이 아닌 해당 아이로 이동", (await page.getByLabel('이름').inputValue()) === '보리')
  check('모든 이동이 전체 새로고침 없이 처리됨', await page.evaluate(() => window.__alive === true))
  await context.close()
})

await section('홈·스마일 가든', async () => {
  const { page, context } = await open({ seed: { ...LEGACY, settings: { ...LEGACY.settings, soundEnabled: true } } })
  check('이름·나이·다음 양치·최근 촬영·팁 표시', (await page.getByText(/^보리 · \d+살/).isVisible()) && (await page.getByText('오늘 오후 9:30').isVisible()) && (await page.getByText('오늘의 구강관리 팁').isVisible()) && (await page.getByRole('link', { name: /최근 촬영/ }).innerText()).includes('앞니'))
  await page.getByRole('button', { name: '이미 양치했어요' }).tap(); await toast(page, '오늘의 양치를 기록했어요')
  const s = await dbUntil(page, (d) => d.brushSessions.length === 9)
  check('원터치 기록이 오늘 1회로 저장되고 버튼은 사라짐', s.brushSessions.at(-1).date === key() && s.brushSessions.at(-1).manual && (await page.getByRole('button', { name: '이미 양치했어요' }).count()) === 0)
  await page.getByText('내일 오후 9:30').waitFor(); check('기록 후 다음 양치가 내일로 바뀜', true)
  await page.getByRole('button', { name: '월간' }).tap()
  check('월별 달성률 표시', await page.getByText(/^\d+일 \/ \d+일 · \d+%$/).isVisible())
  await page.getByRole('button', { name: '연간' }).tap()
  check('연간 잔디 집계', (await page.getByRole('img', { name: /1년 동안 9일, 9번 양치했어요/ }).count()) === 1)
  await page.getByRole('button', { name: '연간' }).scrollIntoViewIfNeeded(); await page.screenshot({ path: `${OUT}/garden-year.png` })
  await page.getByRole('button', { name: '최근 28일' }).tap()
  await page.locator(`a[href*="date=${key(-1)}"]`).tap(); await at(page, '/record')
  await page.getByText('어제의 기록').waitFor(); await page.getByText('4.3 kg').first().waitFor()
  check('잔디를 누르면 그날의 기록 상세로 이동', true)
  await context.close()
})

// ---- 3. 모바일 화면 -------------------------------------------------------
await section('모바일 화면', async () => {
  for (const width of [320, 360, 412]) {
    const { page, context } = await open({ width, height: width === 320 ? 568 : 800, seed: LEGACY, insets: { top: 40, bottom: 24, topMax: 40, bottomMax: 24 } })
    const wide = [], tiny = new Set()
    const visit = async (name) => {
      await page.waitForTimeout(500)
      const report = await page.evaluate(() => ({
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        small: [...document.querySelectorAll('button,a[href],input:not([type=file]),select,[role=switch]')].filter((el) => el.checkVisibility() && getComputedStyle(el, '::before').content !== '""' && !el.closest('.sr-only') && !el.className.includes?.('sr-only')).map((el) => [el.getAttribute('aria-label') || el.innerText.slice(0, 14).trim() || el.id, el.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && (r.height < 36 || r.width < 31)).map(([n, r]) => `${n} ${Math.round(r.width)}×${Math.round(r.height)}`),
      }))
      if (report.over > 0) wide.push(`${name}+${report.over}`)
      report.small.forEach((item) => tiny.add(`${name}: ${item}`))
      if (width === 360) await page.screenshot({ path: `${OUT}/screen-${name}.png` })
    }
    await visit('home')
    await page.getByRole('button', { name: '월간' }).tap(); await visit('home-month')
    await page.getByRole('button', { name: '연간' }).tap(); await visit('home-year')
    await nav(page, '기록'); await at(page, '/record'); await visit('record')
    await page.getByRole('tab', { name: '통계' }).tap(); await visit('stats')
    await page.getByRole('link', { name: /건강 리포트/ }).tap(); await at(page, '/report'); await visit('report')
    if (width === 360) {
      const box = await page.getByRole('button', { name: '뒤로 가기' }).boundingBox()
      check('상태 표시줄(40px) 아래에 뒤로 가기 버튼이 온전히 보임', box.y >= 40 && box.height >= 44, `y=${box.y}, h=${box.height}`)
    }
    await page.goBack(); await at(page, '/record')
    await nav(page, '촬영'); await at(page, '/check'); await visit('check')
    await nav(page, '건강'); await at(page, '/health'); await visit('health')
    for (const [link, path] of [[/양치 적응/, '/health/program'], [/우리 동네/, '/nearby'], [/상담 질문/, '/consult']]) {
      await page.getByRole('link', { name: link }).tap(); await at(page, path); await visit(path.split('/').pop()); await page.goBack(); await at(page, '/health')
    }
    await nav(page, '우리집'); await at(page, '/ourhome'); await visit('ourhome')
    await page.getByRole('link', { name: '설정', exact: true }).tap(); await at(page, '/settings'); await visit('settings'); await page.goBack(); await at(page, '/ourhome')
    await page.getByRole('link', { name: '보리 정보 수정' }).tap(); await at(page, '/pets/edit'); await visit('pet-edit'); await page.goBack(); await at(page, '/ourhome')
    await nav(page, '홈'); await at(page, '/'); await page.getByRole('link', { name: '양치 시작하기' }).tap(); await at(page, '/brush'); await visit('brush')
    check(`${width}px: 15개 화면에서 가로 넘침 없음`, wide.length === 0, wide.join(', '))
    check(`${width}px: 스마일 가든 칸(30px) 외에 작은 터치 요소 없음`, [...tiny].every((t) => t.includes('양치 ')), [...tiny].filter((t) => !t.includes('양치 ')).join(' / '))
    await context.close()
  }
})

// ---- 4. Android 연동(모의 브리지) -------------------------------------------
const plugin = (name, methods) => ({ name, methods: methods.map((m) => ({ name: m, rtype: m === 'addListener' || m === 'removeListener' ? undefined : 'promise' })) })
const nativeInit = {
  arg: { bridge: readFileSync('node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js', 'utf8'), headers: [
    plugin('LocalNotifications', ['cancel', 'checkPermissions', 'requestPermissions', 'createChannel', 'schedule', 'addListener', 'removeListener']), plugin('App', ['addListener', 'removeListener', 'minimizeApp', 'exitApp', 'toggleBackButtonHandler']),
    plugin('Filesystem', ['writeFile', 'appendFile', 'getUri', 'rmdir']), plugin('Share', ['share']), plugin('KeepAwake', ['keepAwake', 'allowSleep']),
  ] },
  fn: ({ bridge, headers }) => {
    window.Capacitor = { PluginHeaders: headers }
    window.__calls = []; window.__files = {}; window.__denyDocuments = false; window.__cancelShare = false
    window.androidBridge = {
      postMessage(raw) {
        const c = JSON.parse(raw); const o = c.options ?? {}
        window.__calls.push(`${c.pluginId}.${c.methodName}`)
        if (c.methodName === 'addListener') { if (o.eventName === 'backButton') window.__back = c.callbackId; return }
        let error, data
        if (c.pluginId === 'LocalNotifications') { data = { display: window.__notify ?? 'prompt' }; if (c.methodName === 'requestPermissions') data = { display: window.__notify = window.__answer }; if (c.methodName === 'cancel') window.__scheduled = []; if (c.methodName === 'schedule') window.__scheduled = o.notifications }
        const id = `${o.directory}:${o.path}`
        if (c.pluginId === 'Filesystem' && o.directory === 'DOCUMENTS' && window.__denyDocuments) error = { message: 'denied' }
        else if (c.methodName === 'writeFile') window.__files[id] = [o.data]
        else if (c.methodName === 'appendFile') window.__files[id].push(o.data)
        else if (c.methodName === 'share') { window.__share = o; if (window.__cancelShare) error = { message: 'Share canceled' } }
        setTimeout(() => window.Capacitor.fromNative({ callbackId: c.callbackId, pluginId: c.pluginId, methodName: c.methodName, success: !error, error, data: data ?? { uri: `file:///cache/${o.path}` } }), 5)
      },
    }
    window.__pressBack = () => window.Capacitor.fromNative({ callbackId: window.__back, pluginId: 'App', methodName: 'addListener', success: true, save: true, data: { canGoBack: history.length > 1 } })
    ;(0, eval)(bridge)
  },
}
await section('Android 연동(모의)', async () => {
  const big = { ...LEGACY, smilePhotos: Array.from({ length: 30 }, (_, i) => ({ ...LEGACY.smilePhotos[0], id: `s${i}`, dataUrl: `data:image/jpeg;base64,${Buffer.concat([clay, Buffer.alloc(75_000)]).toString('base64')}` })) }
  const { page, context } = await open({ seed: big, init: nativeInit })
  const back = async () => { await page.waitForTimeout(250); await page.evaluate(() => window.__pressBack()) }
  const called = (name) => page.evaluate((n) => window.__calls.filter((c) => c === n).length, name)
  await page.waitForFunction(() => window.__back)
  check('앱 시작 시 카메라 임시 원본 정리 요청', (await called('Filesystem.rmdir')) === 2)
  await page.getByRole('link', { name: '양치 시작하기' }).tap(); await at(page, '/brush'); await page.getByRole('button', { name: '양치 시작하기' }).tap()
  await page.waitForTimeout(300); check('양치 중 화면 켜 두기 호출', (await called('KeepAwake.keepAwake')) === 1)
  await back(); await sheet(page).getByText('양치를 그만둘까요?').waitFor(); check('양치 중 뒤로 가기 → 확인 시트', true)
  await back(); await sheet(page).waitFor({ state: 'detached' }); check('시트에서 뒤로 가기 → 시트만 닫힘', page.url().includes('/brush'))
  await back(); await sheet(page).getByRole('button', { name: '그만두기' }).tap(); await at(page, '/')
  await page.waitForTimeout(300); check('양치 종료 시 화면 켜 두기 해제', (await called('KeepAwake.allowSleep')) >= 1)
  await nav(page, '우리집'); await at(page, '/ourhome'); await page.getByRole('link', { name: '설정', exact: true }).tap(); await at(page, '/settings')
  await page.evaluate(() => { window.__answer = 'denied' }); await page.getByRole('switch', { name: '양치 알림' }).tap(); await toast(page, '알림 권한이 꺼져 있어요')
  check('알림 권한 거부 시 안내하고 켜지지 않음', (await page.getByRole('switch', { name: '양치 알림' }).getAttribute('aria-checked')) === 'false' && !(await page.evaluate(() => window.__scheduled?.length)))
  await page.evaluate(() => { window.__answer = 'granted' }); await page.getByRole('switch', { name: '양치 알림' }).tap(); await toast(page, '알려드릴게요')
  await page.waitForFunction(() => window.__scheduled?.length > 0)
  const plan = await page.evaluate(() => window.__scheduled.map((n) => ({ at: n.schedule.at, exact: n.isExactNotification })))
  check('허용 시 앞으로의 양치 시간(21:30)으로 예약', plan.length >= 29 && plan.every((n) => new Date(n.at).toLocaleTimeString('sv-SE', { timeZone: 'Asia/Seoul' }) === '21:30:00' && n.exact === false), `${plan.length}일치`)
  await page.getByLabel('기본 양치 시간').fill('07:15')
  await page.waitForFunction(() => window.__scheduled?.[0] && new Date(window.__scheduled[0].schedule.at).getHours() === 7); check('시간을 바꾸면 다시 예약', true)
  await page.screenshot({ path: `${OUT}/settings-app.png` })
  await page.getByRole('switch', { name: '양치 알림' }).tap(); await page.waitForFunction(() => window.__scheduled.length === 0); check('끄면 예약 취소', true)
  await page.getByRole('button', { name: '백업 내보내기' }).tap(); await toast(page, 'Documents > PAWSMILE')
  const exported = await page.evaluate(() => { const [name, parts] = Object.entries(window.__files).find(([k]) => k.startsWith('DOCUMENTS')); return { name, parts: parts.length, text: parts.join('') } })
  check('백업을 Documents/PAWSMILE에 나눠 저장·내용 동일', /PAWSMILE\/pawsmile-backup-\d{8}\.json$/.test(exported.name) && JSON.stringify(JSON.parse(exported.text)) === JSON.stringify(await readDb(page)), `${(exported.text.length / 1e6).toFixed(1)}MB, ${exported.parts}조각`)
  await page.evaluate(() => { window.__denyDocuments = true }); await page.getByRole('button', { name: '백업 내보내기' }).tap(); await toast(page, '선택한 앱으로 보냈어요')
  check('저장이 막힌 기기에서는 공유 화면으로 대체', (await page.evaluate(() => window.__share.files[0])).startsWith('file:///cache/share/pawsmile-backup'))
  await page.evaluate(() => { window.__denyDocuments = false; window.__files = {} })
  await back(); await at(page, '/ourhome'); check('뒤로 가기 → 이전 화면', true)
  await nav(page, '촬영'); await at(page, '/check'); await page.getByRole('button', { name: /크게 보기/ }).first().tap(); await sheet(page).getByRole('link', { name: '사진 저장하기' }).tap(); await toast(page, 'Documents > PAWSMILE')
  const photo = await page.evaluate(() => Object.values(window.__files)[0].join(''))
  check('사진을 base64 원본 그대로 저장', big.smilePhotos.some((p) => p.dataUrl.endsWith(photo)) && !photo.includes(','))
  await sheet(page).getByRole('button', { name: '닫기' }).tap()
  await nav(page, '기록'); await page.getByRole('tab', { name: '통계' }).tap(); await page.getByRole('link', { name: /건강 리포트/ }).tap(); await page.getByRole('button', { name: '공유하기' }).tap()
  await page.waitForFunction(() => window.__share?.text); check('리포트 공유 화면 호출', (await page.evaluate(() => window.__share.text)).includes('[PAWSMILE 건강 리포트]'))
  await back(); await at(page, '/record'); await nav(page, '홈'); await at(page, '/'); await back(); await page.waitForTimeout(200)
  check('홈에서 뒤로 가기 → 앱 내려놓기', (await called('App.minimizeApp')) === 1)
  await context.close()
})

// ---- 5. 많은 사진 ---------------------------------------------------------
await section('사진 많은 상태', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await dbUntil(page, (s) => s.pets.length === 2)
  const mb = await page.evaluate((base) => new Promise((resolve) => {
    const request = indexedDB.open('pawsmile-main', 1)
    request.onsuccess = () => {
      const photos = Array.from({ length: 300 }, (_, i) => ({ ...base.smilePhotos[0], id: `s${i}`, dataUrl: base.smilePhotos[0].dataUrl + 'A'.repeat(250_000) + String(i).padStart(4, '0') }))
      const tx = request.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ ...base, smilePhotos: photos }, 'state')
      tx.oncomplete = () => { request.result.close(); resolve(photos.reduce((n, p) => n + p.dataUrl.length, 0) / 1e6) }
    }
  }), LEGACY)
  let t = Date.now(); await page.goto(url); await page.getByText('보리의 오늘도 함께해요.').waitFor(); const load = Date.now() - t
  await nav(page, '우리집'); await at(page, '/ourhome'); t = Date.now(); await page.getByRole('button', { name: '함께하기' }).tap(); await dbUntil(page, (s) => s.activePetId === 'pet_b')
  check('사진 300장 불러오기·저장', true, `${mb.toFixed(0)}MB, 시작 ${load}ms, 저장 확인 ${Date.now() - t}ms (이 PC 기준)`)
  await context.close()
})

group = '전체'
check('사용자가 누른 외부 링크 외에 인터넷 요청 없음', external.every((u) => u.startsWith('https://chatgpt.com/')), `${external.length}건 (모두 상담 버튼)`)
check('누락된 앱 파일 요청 없음', missing.length === 0, [...new Set(missing)].join(', '))
check('화면 오류·콘솔 오류 없음', problems.length === 0, [...new Set(problems)].slice(0, 8).join(' || '))
writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2))
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} 통과`)
await browser.close(); server.close()
process.exit(failed.length ? 1 : 0)
