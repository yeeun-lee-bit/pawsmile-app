// 사용법: pnpm build:app && pnpm test:e2e   (QUICK=1 이면 실제 2분 타이머 시험은 생략)
// 앱 빌드(out/)를 Android 휴대폰 크기의 Chrome에서 실제로 조작한다.
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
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
  version: 1, onboardedAt: iso(-20), heroPhoto: small, caregiverName: '예은', caregiverPhoto: null,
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

// ---- 비교 도구 -------------------------------------------------------------
const canon = (v) => Array.isArray(v) ? (v.every((x) => x?.id) ? [...v].sort((a, b) => (a.id < b.id ? -1 : 1)) : v).map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b))
const diff = (a, b) => Object.keys({ ...a, ...b }).filter((k) => !same(a[k], b[k])).join()
const countsMatch = (web, app) => web.pets.length === app.pets.length && web.brushing.length + web.appOnly.brushSessions.length === app.brushSessions.length && web.photos.length + web.appOnly.smilePhotos.length === app.smilePhotos.length && web.observations.length + web.treatments.length + (web.health ?? []).length + web.appOnly.records.length === app.records.length
/** pawsmile-web lib/validate.ts(isAppState)와 같은 조건. 이 조건을 통과해야 웹에서 복원된다. */
function webAccepts(v) {
  const str = (x) => typeof x === 'string', num = (x) => typeof x === 'number' && Number.isFinite(x), day = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x), image = (x) => /^(data:image\/|\/images\/)/.test(x)
  return str(v.guardianName) && (v.activePetId === null || str(v.activePetId)) && ['brushingReminder', 'photoReminder', 'vetReminder', 'weeklyReport', 'marketing'].every((k) => typeof v.settings[k] === 'boolean') && str(v.settings.brushingTime) &&
    v.pets.every((p) => str(p.id) && str(p.name) && str(p.breed) && day(p.birthDate) && image(p.avatar) && Array.isArray(p.concerns)) &&
    v.brushing.every((l) => str(l.id) && str(l.petId) && day(l.date) && str(l.completedAt) && num(l.durationSec) && str(l.method) && num(l.mood)) &&
    v.photos.every((p) => str(p.id) && str(p.petId) && day(p.date) && str(p.createdAt) && str(p.angle) && image(p.src)) &&
    v.observations.every((o) => str(o.id) && str(o.petId) && day(o.date) && Array.isArray(o.symptoms)) &&
    v.treatments.every((t) => str(t.id) && str(t.petId) && day(t.date) && str(t.type) && str(t.clinic)) && v.training.every((t) => str(t.petId) && num(t.stepId))
}
// 웹 앱이 저장하는 모양의 예. 앱 화면에 없는 항목(score, method, mood, nextDate 등)을 일부러 넣었다.
const WEB = {
  guardianName: '지우', activePetId: 'w1',
  pets: [{ id: 'w1', name: '초코', breed: '푸들', birthDate: '2019-03-02', weightKg: 5.4, sex: 'male', avatar: small, concerns: ['치석'], createdAt: key(-40) }],
  brushing: [{ id: 'wb1', petId: 'w1', date: key(-1), completedAt: iso(-1), durationSec: 95, method: 'gauze', mood: 5, memo: '잘 참았어요' }],
  photos: [{ id: 'wp1', petId: 'w1', date: key(-1), createdAt: iso(-1), angle: 'full', src: small, score: 72, note: '전체' }],
  observations: [{ id: 'wo1', petId: 'w1', date: key(-2), symptoms: ['gums', 'drool'], severity: 'mid', memo: '왼쪽' }, { id: 'wo2', petId: 'w1', date: key(-3), symptoms: ['none'], severity: 'low' }],
  treatments: [{ id: 'wt1', petId: 'w1', date: key(-10), type: 'scaling', clinic: '튼튼동물병원', vet: '김수의', memo: '전신마취', nextDate: '2027-06-01' }],
  training: [{ petId: 'w1', stepId: 2, doneAt: key(-5) }],
  settings: { brushingReminder: true, brushingTime: '21:10', photoReminder: true, vetReminder: true, weeklyReport: true, marketing: false },
}
const goSettings = async (page) => { await nav(page, '우리집'); await at(page, '/ourhome'); await page.getByRole('link', { name: '설정', exact: true }).tap(); await at(page, '/settings') }
const exportBackup = async (page) => { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '백업 내보내기' }).tap()]); return readFileSync(await d.path(), 'utf8') }

/** 앱은 항상 첫 화면으로 열리므로(확장자 없는 주소 → index.html) 다른 화면은 앱 안에서 이동해 연다. */
async function visitPath(page, path) {
  await page.goto(url); await page.waitForSelector('main#main:not(:has-text("준비하고"))')
  if (path !== '/') { await page.evaluate((p) => window.next.router.push(p), path); await at(page, path.split('?')[0]) }
  await page.waitForTimeout(350)
}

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
  const { page, context } = await open({ init: { fn: () => { window.__tones = 0; const make = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.__tones += 1; return make.call(this) } } } })
  await page.screenshot({ path: `${OUT}/onboarding.png` })
  check('첫 화면에 예시 둘러보기 버튼 없음, 자동 재생 없음', (await page.getByText('예시 기록').count()) === 0 && (await page.evaluate(() => window.__tones)) === 0)
  await page.getByRole('button', { name: '우리 아이 사진으로 시작하기' }).tap(); await page.waitForTimeout(400)
  const tones = await page.evaluate(() => window.__tones)
  await sheet(page).getByRole('button', { name: '닫기' }).tap(); await page.getByRole('button', { name: '우리 아이 사진으로 시작하기' }).tap(); await page.waitForTimeout(400)
  check('시작 버튼에서 시그니처 사운드 1회, 다시 눌러도 반복 없음', tones === 11 && (await page.evaluate(() => window.__tones)) === 11, `${tones}음`)
  check('촬영 입력이 후면 카메라를 요청함', (await page.getByLabel('사진 촬영', { exact: true }).getAttribute('capture')) === 'environment')
  await page.getByLabel('사진 촬영', { exact: true }).setInputFiles(file('p.jpg', rotated(sage)))
  await at(page, '/pets/new'); const shown = await page.getByAltText('우리 아이 프로필 사진').getAttribute('src')
  const state = await dbUntil(page, (s) => s.heroPhoto)
  const [w, h] = await size(page, state.heroPhoto)
  check('4000×3000 세로 촬영본이 바르게 회전·축소 저장됨', w === 900 && h === 1200, `${w}×${h}`)
  check('찍은 사진이 등록 화면에 자동으로 들어옴', shown === state.heroPhoto)
  await page.goto(url); await page.getByText('사진 속 아이의 이름을 알려주세요').waitFor(); await page.getByRole('link', { name: '사진 속 아이의 이름을 알려주세요' }).tap(); await at(page, '/pets/new')
  check('등록 전에 앱을 껐다 켜도 사진이 남아 있음', (await page.getByAltText('우리 아이 프로필 사진').getAttribute('src')) === shown)
  await page.getByLabel('이름').fill('로만'); await page.screenshot({ path: `${OUT}/pet-new-photo.png` }); await page.getByRole('button', { name: '등록하기' }).tap(); await toast(page, '로만을 등록했어요'); await at(page, '/')
  const saved = await dbUntil(page, (d) => d.pets.length === 1)
  check('같은 사진이 프로필에 1번만 저장되고 홈에 표시', saved.pets[0].photo.dataUrl === shown && saved.heroPhoto === null && (await page.getByAltText('로만의 사진').getAttribute('src')) === shown)
  await nav(page, '우리집'); await page.getByRole('link', { name: '우리 아이 추가' }).tap(); await at(page, '/pets/new')
  check('둘째 등록에는 첫째 사진이 들어가지 않음', (await page.getByAltText('우리 아이 프로필 사진').count()) === 0)
  await page.getByLabel('이름').fill('콩이'); await page.getByRole('button', { name: '세이지 캐릭터' }).tap(); await page.getByRole('button', { name: '등록하기' }).tap(); await at(page, '/'); await page.getByText('콩이의 오늘도 함께해요.').waitFor()
  await nav(page, '우리집'); await page.getByText('콩이와 함께하는 소중한 일상').waitFor(); check('우리집: 지금 함께하는 아이의 이름으로 소개', true)
  await page.getByRole('button', { name: '함께하기' }).tap(); await page.getByText('로만과 함께하는 소중한 일상').waitFor(); await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/ourhome-photo.png` })
  check('아이를 바꾸면 우리집 카드·홈 사진도 바뀜', (await page.locator('section[aria-labelledby=caregiver-heading] img').getAttribute('src')) === shown)
  await nav(page, '홈'); await page.getByAltText('로만의 사진').waitFor(); await page.goto(url); check('다시 열어도 이름·사진 유지', (await page.getByAltText('로만의 사진').getAttribute('src')) === shown)
  await context.close()
  // 이전 버전에서 사진이 넘어오지 않은 채 등록된 기록
  const old = await open({ seed: { ...EMPTY, heroPhoto: small, pets: [pet('pet_a', '보리', { photo: null })], activePetId: 'pet_a' } })
  check('이전 버전에서 빠졌던 첫 사진을 그 아이에게 되돌려 줌', (await old.page.getByAltText('보리의 사진').getAttribute('src')) === small)
  await old.context.close()
})
await section('반려견 프로필', async () => {
  const { page, context } = await open({ seed: EMPTY })
  await page.getByRole('link', { name: '우리 아이를 등록해 주세요' }).tap()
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
await section('홈 양치 시간 변경', async () => {
  const { page, context } = await open({ seed: EMPTY })
  const change = page.getByRole('button', { name: '양치 시간 변경' })
  await change.tap()
  await sheet(page).getByLabel('기본 양치 시간').fill('21:15')
  await sheet(page).getByRole('button', { name: '저장', exact: true }).tap()
  await toast(page, '양치 시간을 변경했어요.')
  check('홈 양치 시간 바로 반영', (await change.innerText()).includes('9:15'))
  check('시간 저장', (await dbUntil(page, (s) => s.settings.brushTime === '21:15')).settings.brushTime === '21:15')
  await change.tap()
  await sheet(page).getByLabel('기본 양치 시간').fill('06:30')
  await sheet(page).getByRole('button', { name: '취소' }).tap()
  check('취소 시 기존 시간 유지', (await change.innerText()).includes('9:15'))
  await goSettings(page)
  check('설정 화면과 시간 연동', (await page.getByLabel('기본 양치 시간').inputValue()) === '21:15')
  await page.goto(url)
  await change.waitFor()
  check('재실행 후 시간 유지', (await change.innerText()).includes('9:15'))
  await context.close()
})
await section('사진·캐릭터 선택 없이 등록 및 취소', async () => {
  const { page, context } = await open({ seed: EMPTY })
  await page.getByRole('link', { name: '우리 아이를 등록해 주세요' }).tap()
  await at(page, '/pets/new')
  const none = page.getByRole('button', { name: '사진·캐릭터 없이 등록' })
  check('기본은 사진·캐릭터 없음', (await none.getAttribute('aria-pressed')) === 'true')
  await page.getByRole('button', { name: '세이지 캐릭터' }).tap()
  check('캐릭터 선택 후 없음으로 변경', (await none.getAttribute('aria-pressed')) === 'false')
  await none.tap()
  check('없음 선택으로 캐릭터 해제', (await none.getAttribute('aria-pressed')) === 'true')
  await page.getByRole('button', { name: '사진 선택' }).tap()
  await sheet(page).getByRole('button', { name: '사진 없이 계속' }).tap()
  await page.getByRole('button', { name: '사진 선택' }).tap()
  await page.getByLabel('앨범에서 사진 선택').setInputFiles(file('cancel.jpg', clay))
  await toast(page, '사진을 준비했어요')
  await page.getByAltText('우리 아이 프로필 사진').waitFor()
  await page.getByRole('button', { name: '뒤로 가기' }).tap()
  await at(page, '/')
  const cancelled = await readDb(page)
  check('등록 화면에서 나가면 미등록 사진·프로필이 저장되지 않음', cancelled.heroPhoto === null && cancelled.pets.length === 0)
  await page.getByRole('link', { name: '우리 아이를 등록해 주세요' }).tap()
  await at(page, '/pets/new')
  await page.getByLabel('이름').fill('사진없는아이')
  await page.getByRole('button', { name: '사진 선택' }).tap()
  await page.getByLabel('앨범에서 사진 선택').setInputFiles(file('clear.jpg', clay))
  await toast(page, '사진을 준비했어요')
  await none.tap()
  await page.getByRole('button', { name: '등록하기' }).tap()
  await at(page, '/')
  const saved = await dbUntil(page, (s) => s.pets.length === 1)
  check('사진 취소 후 등록하면 사진·캐릭터 모두 없음', saved.pets[0].photo === null && saved.heroPhoto === null)
  await nav(page, '우리집')
  await page.getByRole('link', { name: '사진없는아이 정보 수정' }).tap()
  await page.getByRole('button', { name: '세이지 캐릭터' }).tap()
  await page.getByRole('button', { name: '저장하기' }).tap()
  await at(page, '/ourhome')
  await page.getByRole('link', { name: '사진없는아이 정보 수정' }).tap()
  await page.getByRole('button', { name: '사진·캐릭터 사용 안 함' }).tap()
  await page.getByRole('button', { name: '저장하기' }).tap()
  check('등록된 캐릭터도 저장 시 제거됨', (await dbUntil(page, (s) => s.pets[0].photo === null)).pets[0].photo === null)
  await context.close()
})
await section('휠에서 누른 항목', async () => {
  const { page, context } = await open({ seed: EMPTY })
  await page.getByRole('link', { name: /우리 아이를 등록/ }).tap(); await at(page, '/pets/new')
  const got = []
  for (const breed of ['푸들', '비글', '토이 푸들']) {
    await page.getByRole('button', { name: /견종/ }).first().tap(); await sheet(page).waitFor()
    await sheet(page).getByRole('option', { name: breed, exact: true }).evaluate((el) => el.click()) // 굴러가는 도중에 바로 선택
    await sheet(page).getByRole('button', { name: '이 견종으로 선택' }).evaluate((el) => el.click())
    await sheet(page).waitFor({ state: 'detached' }); got.push((await page.getByRole('button', { name: /견종/ }).first().innerText()).includes(breed))
  }
  check('목록이 돌아가는 중에 확정해도 누른 견종이 저장됨', got.every(Boolean), got.join())
  // 연도가 바뀌어 다시 그려지는 순간마다 월을 굴려, 월이 되돌아가지 않는지 본다.
  const lost = []
  for (let i = 0; i < 12; i += 1) {
    await page.getByRole('button', { name: /생일/ }).tap(); await sheet(page).waitFor(); await page.waitForTimeout(250)
    const month = await page.evaluate(async (delay) => {
      const year = document.querySelector('[role=listbox][aria-label="출생 연도"]'), m = document.querySelector('[role=listbox][aria-label="출생 월"]')
      const next = Math.round(m.scrollTop / 40) === 1 ? 0 : 1
      year.scrollTop = 40 * (3 + (delay % 4)); await new Promise((r) => setTimeout(r, delay * 3)); m.scrollTop = 40 * next
      await new Promise((r) => setTimeout(r, 400)); return [next, Math.round(m.scrollTop / 40)]
    }, i)
    if (month[0] !== month[1]) lost.push(i)
    await sheet(page).getByRole('button', { name: '선택', exact: true }).tap(); await sheet(page).waitFor({ state: 'detached' })
  }
  check('연도와 월을 잇달아 굴려도 월이 되돌아가지 않음', lost.length === 0, `12번 중 ${lost.length}번`)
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
  await nav(page, '우리집')
  await page.getByRole('button', { name: '보호자 사진 변경' }).tap()
  await page.getByLabel('보호자 앨범에서 사진 선택').setInputFiles(file('guardian.jpg', clay))
  await page.getByAltText('보호자 사진 미리보기').waitFor()
  await sheet(page).getByRole('button', { name: '취소' }).tap()
  check('보호자 사진 취소 시 저장 안 됨', (await readDb(page)).caregiverPhoto === null)
  await page.getByRole('button', { name: '보호자 사진 변경' }).tap()
  await page.getByLabel('보호자 앨범에서 사진 선택').setInputFiles(file('guardian.jpg', clay))
  await page.getByAltText('보호자 사진 미리보기').waitFor()
  await sheet(page).getByRole('button', { name: '저장', exact: true }).tap()
  await page.getByAltText('보호자 프로필 사진').waitFor()
  const guardian = await dbUntil(page, (d) => Boolean(d.caregiverPhoto))
  check('보호자 사진 저장 및 반려견 사진과 독립', guardian.caregiverPhoto && guardian.pets[0].photo.dataUrl === LEGACY.pets[0].photo.dataUrl)
  await page.goto(url); await nav(page, '우리집'); await page.getByAltText('보호자 프로필 사진').waitFor()
  check('재시작 후 보호자 사진 유지', (await page.getByAltText('보호자 프로필 사진').getAttribute('src')) === guardian.caregiverPhoto)
  await page.getByRole('button', { name: '닉네임 변경' }).tap()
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
  const envelope = JSON.parse(backup)
  check('백업이 웹과 같은 형식이고 웹의 복원 검사를 통과', envelope.app === 'PAWSMILE' && envelope.version === 1 && webAccepts(envelope.state))
  await page.getByRole('button', { name: '기록 모두 지우기' }).tap(); await sheet(page).getByRole('button', { name: '모두 지우기' }).tap()
  await page.getByRole('button', { name: '건너뛰기' }).tap()
  check('모두 지우기 후 첫 화면부터 시작', (await dbUntil(page, (d) => d.pets.length === 0)).pets.length === 0)
  await nav(page, '우리집'); await page.getByRole('link', { name: '설정', exact: true }).tap()
  await page.getByLabel('백업 파일 선택').setInputFiles(file('bad.json', Buffer.from('{}'), 'application/json')); await toast(page, '백업 파일을 읽지 못했어요')
  await page.getByLabel('백업 파일 선택').setInputFiles(file('ok.json', backup, 'application/json'))
  await sheet(page).getByRole('button', { name: '가져오기' }).tap()
  const back = await dbUntil(page, (d) => d.pets.length === 2)
  check('백업 → 삭제 → 복원 왕복 후 동일', same(back, s), diff(back, s))
  check('보호자 사진도 백업·복원됨', back.caregiverPhoto === guardian.caregiverPhoto && envelope.state.appOnly.caregiverPhoto === guardian.caregiverPhoto)
  await page.getByRole('button', { name: '개인정보처리방침' }).tap()
  const policy = await sheet(page).innerText()
  check('처리방침에 운영자·문의 이메일 표시', policy.includes('LY STUDIO') && policy.includes('yy24030839@gmail.com'))
  check('처리방침에 지도·ChatGPT 전달 안내, 앱에는 방문 통계 없음', policy.includes('ChatGPT') && policy.includes('네이버지도') && !policy.includes('Vercel'))
  await page.screenshot({ path: `${OUT}/privacy.png` })
  await sheet(page).getByRole('button', { name: '닫기' }).tap(); await page.getByRole('button', { name: '오픈소스 라이선스' }).tap(); await sheet(page).getByText(/capacitor\/core/).first().waitFor(); check('앱 안에서 오픈소스 라이선스 전문 표시', true)
  await context.close()
})
await section('건강 화면', async () => {
  const { page, context } = await open({ seed: LEGACY, permissions: ['geolocation', 'clipboard-read', 'clipboard-write'], geolocation: { latitude: 37.38, longitude: 126.8 } })
  await page.evaluate(() => { window.__alive = true })
  await nav(page, '건강'); await at(page, '/health')
  const more = page.getByRole('button', { name: /건강 글 더 보기/ })
  check('전체 건강 글은 처음에 5편만 표시', await page.locator('section[aria-labelledby=articles-heading] li').count() === 5)
  await more.tap()
  const links = await page.locator('main a[href^="/health/"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')).filter((h) => !h.includes('program')))
  let opened = 0
  for (const href of links) {
    await page.locator(`main a[href="${href}"]`).first().tap(); await at(page, href)
    await page.getByText('진단이나 치료를 대신하지 않아요').waitFor(); opened += 1
    await page.getByRole('button', { name: '뒤로 가기' }).tap(); await at(page, '/health')
    if (await more.count()) await more.tap()
    await page.locator(`main a[href="${href}"]`).first().waitFor()
  }
  check('건강 글 전체 열기·뒤로 가기', opened === links.length && opened >= 15, `${opened}편`)
  await page.getByRole('button', { name: '글 접기' }).tap()
  check('건강 글 접기', await page.locator('section[aria-labelledby=articles-heading] li').count() === 5)
  await nav(page, '촬영'); await at(page, '/check')
  check('촬영에는 건강 글 중복 없음', await page.locator('main a[href^="/health/"]').count() === 0)
  await nav(page, '건강'); await at(page, '/health')
  await page.getByRole('button', { name: '구강', exact: true }).tap(); await page.getByRole('link', { name: /양치 적응 프로그램/ }).tap(); await page.getByRole('checkbox').nth(2).tap()
  check('적응 프로그램 단계 저장', (await dbUntil(page, (s) => s.programProgress.pet_a.length === 3)).programProgress.pet_a.join() === 'p1,p2,p3')
  await page.getByRole('button', { name: '뒤로 가기' }).tap(); await at(page, '/health')
  await page.getByRole('link', { name: /동물병원 찾기/ }).tap()
  await page.getByLabel('지역 이름').fill('시흥시'); await page.getByRole('button', { name: '현 위치' }).tap()
  await page.getByText('현재 위치 주변으로 검색해요.').waitFor()
  const naver = await page.getByRole('link', { name: /네이버지도/ }).getAttribute('href')
  const kakao = await page.getByRole('link', { name: /카카오맵/ }).getAttribute('href')
  check('현 위치로 시군구 자동 입력 및 두 지도 검색', naver.includes('126.8') && decodeURIComponent(kakao).includes('시흥시 동물병원') && (await page.getByLabel('지역 이름').inputValue()) === '경기도 시흥시')
  const hospitalList=page.locator('section[aria-labelledby="hospital-results"] li')
  await hospitalList.first().waitFor()
  const distances=await hospitalList.locator('span').allInnerTexts()
  const km=distances.filter(t=>/약 .*km/.test(t)).map(t=>Number(t.match(/[\d.]+/)[0]))
  check('현 위치 병원 목록 거리순 표시', km.length>0 && km.every((v,i)=>i===0||v>=km[i-1]) && (await hospitalList.count())<=5)
  const initialCount = Number((await page.locator('section[aria-labelledby="hospital-results"] > div').first().innerText()).match(/(\d+)곳/)[1])
  await page.getByLabel('검색 반경').selectOption('3')
  const narrowCount = Number((await page.locator('section[aria-labelledby="hospital-results"] > div').first().innerText()).match(/(\d+)곳/)[1])
  check('검색 반경 변경', narrowCount <= initialCount)
  await page.getByLabel('검색 반경').selectOption('15')
  await page.getByLabel('정렬',{exact:true}).selectOption('name')
  const alphabetical = await hospitalList.locator('h3').allInnerTexts()
  check('이름순 정렬', alphabetical.length>0 && alphabetical.every((v,i)=>i===0||alphabetical[i-1].localeCompare(v,'ko')<=0))
  await page.getByLabel('정렬',{exact:true}).selectOption('region')
  const addresses = await hospitalList.locator('p').filter({hasNotText:'전화번호 미등록'}).allInnerTexts()
  check('주소순 선택', (await page.getByLabel('정렬',{exact:true}).inputValue())==='region' && addresses.length>0)
  await page.getByLabel('병원명·주소 검색').fill('존재하지않는병원12345')
  check('병원명 검색 결과 없음', await hospitalList.count()===0)
  await page.getByRole('button',{name:'필터 초기화'}).tap()
  await page.getByRole('checkbox',{name:'전화 연결 가능한 병원만'}).check()
  const calls = await hospitalList.locator('a[href^="tel:"]').evaluateAll(links=>links.map(a=>a.getAttribute('href')))
  check('완전한 전화번호만 전화 버튼 연결', calls.length>0 && calls.length===await hospitalList.count() && calls.every(v=>/^tel:\d{8,11}$/.test(v)))
  await page.getByRole('button',{name:'필터 초기화'}).tap()
  await page.getByRole('button',{name:'병원 더 보기'}).tap()
  check('병원 더 보기', (await hospitalList.count())>5)
  await page.getByRole('button',{name:'응급 동물병원',exact:true}).tap()
  const emergencyNames=await hospitalList.locator('h3').allInnerTexts()
  check('응급은 이름에 해당 키워드가 있는 병원만 표시', emergencyNames.every(n=>/24\s*(?:시|시간|h)|응급/i.test(n)))
  await page.getByRole('button',{name:'동물병원',exact:true}).tap()
  await context.clearPermissions(); await page.getByRole('button', { name: '지우기' }).tap(); await page.getByRole('button', { name: '현 위치' }).tap()
  await toast(page, '위치를 확인하지 못했어요'); check('위치 거부 시 지역 입력 안내', true)
  const counts = {}
  for (const name of ['광주광역시 서구', '전라남도 목포시', '전라북도 전주시', '강원도 춘천시', '서울시 강남구', '충남 천안시', '인천 서구']) {
    await page.getByLabel('지역 이름').fill(name)
    await page.waitForFunction(() => /\d+곳/.test(document.querySelector('section[aria-labelledby="hospital-results"]')?.innerText ?? ''))
    counts[name] = await hospitalList.count()
  }
  check('예전 행정구역 이름·줄임말로도 병원을 찾음', Object.values(counts).every((n) => n > 0), JSON.stringify(counts))
  await page.getByLabel('지역 이름').fill('인천 동구'); await hospitalList.first().waitFor()
  check('동구 검색에 남동구가 섞이지 않음', (await hospitalList.allInnerTexts()).every((t) => !t.includes('남동구')))
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: '뒤로 가기' }).tap(); await at(page, '/health')
  await page.getByRole('link', { name: /상담 질문 준비/ }).tap(); await at(page, '/consult')
  check('상담에 중복 촬영 버튼 없음', await page.getByText('상담 전에 미소 사진 남기기').count() === 0)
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

await section('웹 호환', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await goSettings(page)
  const appBackup = await exportBackup(page)
  if (process.env.SAVE_BACKUP) writeFileSync(process.env.SAVE_BACKUP, appBackup)
  const web = JSON.parse(appBackup).state
  check('앱 기록이 웹의 양치·사진·관찰로 옮겨짐', web.brushing.length === 8 && web.photos.length === 1 && web.observations[0].symptoms[0] === 'gums')
  // 웹에서 기록 하나를 더하고 다시 내보낸 상황
  web.brushing.push({ id: 'web_new', petId: 'pet_a', date: key(), completedAt: iso(), durationSec: 120, method: 'finger', mood: 4 })
  const upload = async (value) => { await page.getByLabel('백업 파일 선택').setInputFiles(file('w.json', Buffer.from(JSON.stringify(value)), 'application/json')); await sheet(page).getByRole('button', { name: '가져오기' }).tap(); await toast(page, '백업을 불러왔어요') }
  await upload({ app: 'PAWSMILE', version: 1, exportedAt: iso(), state: web })
  const back = await dbUntil(page, (d) => d.brushSessions.length === 9)
  check('앱 → 웹 → 앱: 웹에서 더한 1건 외에 달라진 기록 없음', same({ ...back, web: undefined, brushSessions: back.brushSessions.filter((b) => b.id !== 'web_new') }, { ...LEGACY, web: undefined }), diff(back, LEGACY))
  await upload({ app: 'PAWSMILE', version: 1, exportedAt: iso(), state: WEB })
  const s = await dbUntil(page, (d) => d.pets[0].name === '초코')
  const vet = s.records.find((r) => r.type === 'vet')
  check('웹 백업을 앱에서 열기', s.caregiverName === '지우' && s.brushSessions[0].durationSec === 95 && s.smilePhotos[0].angle === 'gum' && vet.value === '튼튼동물병원' && vet.detail.includes('스케일링') && vet.detail.includes('2027-06-01') && s.settings.brushTime === '21:10' && !s.settings.notificationsEnabled)
  const again = JSON.parse(await exportBackup(page)).state
  const strip = (v) => Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== '_app' && k !== 'appOnly').map(([k, x]) => [k, strip(x)])) : v
  const lost = Object.keys(WEB).filter((k) => !same(JSON.parse(JSON.stringify(strip(again[k]))), WEB[k]))
  check('웹 → 앱 → 웹: 앱 화면에 없는 정보까지 동일', webAccepts(again) && lost.filter((k) => k !== 'settings').length === 0 && again.settings.photoReminder && again.settings.weeklyReport, lost.join())
  await context.close()

  const old = await browser.newContext({ viewport: { width: 360, height: 800 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })
  const first = await old.newPage()
  await first.goto(`${url}/icon.svg`)
  await first.evaluate((state) => new Promise((resolve) => { const q = indexedDB.open('pawsmile', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => { const tx = q.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put(state, 'state'); tx.oncomplete = () => { q.result.close(); resolve() } } }), WEB)
  await first.goto(url); await first.getByText('초코의 오늘도 함께해요.').waitFor()
  check('같은 주소의 이전 웹 저장소 기록이 자동으로 이어짐', (await dbUntil(first, (d) => d.pets.length === 1)).records.length === 3)
  await old.close()
})
await section('예시 체험·등록 전 기록', async () => {
  const { page, context } = await open()
  await page.goto(`${url}/?demo=1`) // 사용자 화면에는 없는 시험용 주소
  await page.getByText('예시 체험 중이에요').waitFor(); await page.screenshot({ path: `${OUT}/demo-home.png` })
  await page.getByRole('button', { name: '이미 양치했어요' }).tap(); await toast(page, '오늘의 양치를 기록했어요')
  for (const [name, path] of [['기록', '/record'], ['촬영', '/check'], ['건강', '/health'], ['우리집', '/ourhome']]) { await nav(page, name); await at(page, path); await page.getByText('예시 체험 중이에요').waitFor() }
  await page.getByRole('link', { name: '설정', exact: true }).tap(); await at(page, '/settings')
  for (const name of ['백업 내보내기', '백업 가져오기', '기록 모두 지우기']) { await page.getByRole('button', { name }).tap(); await toast(page, '예시 체험 중에는 쓸 수 없어요') }
  const d = await readDb(page)
  check('예시에서 남긴 기록은 저장소에 들어가지 않음', !d || (d.pets.length === 0 && d.brushSessions.length === 0 && d.onboardedAt === null))
  await page.getByRole('button', { name: '끝내기' }).tap(); await page.getByRole('button', { name: '건너뛰기' }).waitFor(); check('끝내면 실제 첫 화면으로 돌아감', true)
  await page.goto(`${url}/?demo=1`); await page.getByText('예시 체험 중이에요').waitFor(); await nav(page, '우리집'); check('우리집에 예시 둘러보기 버튼 없음', (await page.getByText('예시 기록으로').count()) === 0); await page.getByRole('link', { name: '우리 아이 추가' }).tap(); await at(page, '/pets/new')
  await toast(page, '예시 체험을 끝냈어요'); await page.getByLabel('이름').fill('진짜'); await page.getByRole('button', { name: '등록하기' }).tap()
  const real = await dbUntil(page, (x) => x.pets.length === 1)
  check('예시 중 등록을 시작하면 실제 기록으로 저장됨', real.pets[0].name === '진짜' && real.brushSessions.length === 0)
  await context.close()

  const guest = await open({ seed: EMPTY })
  await guest.page.getByRole('button', { name: '이미 양치했어요' }).tap(); await toast(guest.page, '오늘의 양치를 기록했어요')
  await nav(guest.page, '촬영'); await guest.page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('g.jpg', clay)); await sheet(guest.page).getByRole('button', { name: '저장하기' }).tap()
  await nav(guest.page, '우리집'); await guest.page.getByRole('link', { name: '우리 아이 등록하기' }).tap(); await guest.page.getByLabel('이름').fill('보리'); await guest.page.getByRole('button', { name: '등록하기' }).tap()
  const g = await dbUntil(guest.page, (x) => x.pets.length === 1)
  check('등록 전 양치·사진이 첫 아이에게 이어짐', g.brushSessions[0].petId === g.pets[0].id && g.smilePhotos[0].petId === g.pets[0].id)
  await guest.context.close()
})
await section('홈에서 프로필 수정', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await page.getByRole('link', { name: '보리 사진과 이름 수정' }).tap(); await at(page, '/pets/edit')
  await page.getByLabel('이름').fill('보리보리'); await page.getByRole('button', { name: /저장/ }).first().tap(); await at(page, '/')
  await page.getByText('보리보리의 오늘도 함께해요.').waitFor()
  const s = await dbUntil(page, (d) => d.pets[0].name === '보리보리')
  check('홈의 사진을 눌러 고치면 저장되고 홈으로 돌아옴', s.pets.length === 2 && s.pets[0].photo.dataUrl === small && s.brushSessions.length === 8)
  await page.screenshot({ path: `${OUT}/home-edit.png` })
  await page.getByRole('link', { name: '보리보리 프로필 수정' }).tap(); await at(page, '/pets/edit'); await page.getByRole('button', { name: '뒤로 가기' }).tap(); await at(page, '/')
  await context.close()
  const none = await open({ seed: EMPTY })
  check('홈에서 등록 버튼은 하나만 표시', await none.page.locator('a[href="/pets/new"], a[href="/pets/new/"]').count() === 1); await none.page.getByRole('link', { name: '우리 아이를 등록해 주세요' }).tap(); await at(none.page, '/pets/new'); check('등록 전에는 등록 화면으로 이동', true)
  await none.context.close()
})
await section('키보드 입력', async () => {
  const { page, context } = await open({ seed: LEGACY })
  const cdp = await context.newCDPSession(page)
  // 휴대폰의 한글 자판처럼 조합 상태로 한 자씩 넣는다. 자판은 입력칸이 초점을 잃는 순간 닫히므로 blur 횟수를 센다.
  const compose = async (field, syllables) => {
    await field.tap(); await field.evaluate((el) => { window.__blurs = 0; el.addEventListener('blur', () => { window.__blurs += 1 }) })
    for (const [steps, done] of syllables) {
      for (const text of steps) { await cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length }); await page.waitForTimeout(70) }
      await cdp.send('Input.insertText', { text: done }); await page.waitForTimeout(70)
    }
    return { value: await field.inputValue(), blurs: await page.evaluate(() => window.__blurs), focused: await field.evaluate((el) => el === document.activeElement) }
  }
  const NAME = [[['ㅇ', '예'], '예'], [['ㅇ', '으', '은'], '은']]
  await nav(page, '우리집'); await page.getByRole('button', { name: '닉네임 변경' }).tap(); const nick = sheet(page).getByRole('textbox')
  await nick.fill('')
  const a = await compose(nick, NAME)
  check('보호자 닉네임: 한글 조합 중 초점·글자 유지', a.value === '예은' && a.blurs === 0 && a.focused, JSON.stringify(a))
  await sheet(page).getByRole('button', { name: '저장' }).tap(); await sheet(page).waitFor({ state: 'detached' })
  check('저장 후 화면에 표시되고 입력칸이 닫힘', (await dbUntil(page, (d) => d.caregiverName === '예은')).caregiverName === '예은' && (await page.evaluate(() => !/INPUT|TEXTAREA/.test(document.activeElement.tagName))))
  await nav(page, '촬영'); await page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('k.jpg', clay)); await sheet(page).waitFor(); await page.waitForTimeout(200)
  const b = await compose(sheet(page).getByLabel(/메모/), NAME)
  check('사진 메모: 한글 조합 중 초점·글자 유지', b.value === '예은' && b.blurs === 0, JSON.stringify(b))
  await sheet(page).getByRole('button', { name: '닫기' }).tap()
  await nav(page, '기록'); await page.getByRole('button', { name: '기록 추가', exact: true }).tap(); await sheet(page).getByRole('button', { name: '건강 메모' }).or(sheet(page).getByRole('button', { name: '메모' })).first().tap()
  const c = await compose(sheet(page).getByLabel(/메모/), NAME)
  check('건강 메모: 한글 조합 중 초점·글자 유지', c.value === '예은' && c.blurs === 0, JSON.stringify(c))
  await sheet(page).getByRole('button', { name: '닫기' }).tap(); await sheet(page).waitFor({ state: 'detached' }); await nav(page, '우리집')
  for (const [nickname, title] of [['예은', '예은 견주님'], ['예은 견주님', '예은 견주님'], ['지우 엄마', '지우 엄마'], ['보리 견주', '보리 견주님'], ['', '우리 아이 견주님']]) {
    await page.getByRole('button', { name: /닉네임/ }).tap(); await sheet(page).getByRole('textbox').fill(nickname); await sheet(page).getByRole('button', { name: '저장' }).tap(); await sheet(page).waitFor({ state: 'detached' })
    check(`호칭: '${nickname}' → ${title}`, await page.getByText(title, { exact: true }).isVisible())
  }
  // 키보드가 화면을 덮는 기기를 흉내 낸다. (높이 300px)
  await page.getByRole('button', { name: /닉네임/ }).tap(); await sheet(page).waitFor(); await page.evaluate(() => document.documentElement.style.setProperty('--keyboard', '300px')); await page.waitForTimeout(400)
  const save = await sheet(page).getByRole('button', { name: '저장' }).boundingBox(); const input = await sheet(page).getByRole('textbox').boundingBox()
  check('키보드가 떠도 입력칸과 저장 버튼이 그 위에 보임', save.y + save.height <= 500 && input.y > 0, `저장 버튼 아래쪽 ${Math.round(save.y + save.height)}px / 보이는 높이 500px`)
  await context.close()
})
await section('건강 카테고리·설정 아이콘', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await nav(page, '건강'); await at(page, '/health')
  const program = page.getByRole('link', { name: /양치 적응 프로그램/ }), wrong = []
  const rows = { 구강: '구강 건강', 눈: '눈 건강', 피부: '피부 건강', 노령견: '노령견 건강', '영양·체중': '영양 및 체중', 예방: '예방 관리' }
  const cards = { 전체: 'all', 구강: 'oral', 눈: 'eyes', 피부: 'skin', 노령견: 'senior', '영양·체중': 'nutrition', 예방: 'prevention' }
  const destinations = { 전체: '/health/two-minute-brushing-habit', 구강: '/health/program', 눈: '/health/eye-discharge-signs', 피부: '/health/when-itching-needs-attention', 노령견: '/health/noticing-slow-changes', '영양·체중': '/health/measuring-each-meal', 예방: '/health/signs-you-need-a-vet' }
  const tabs = await page.locator('button[aria-pressed]').allInnerTexts()
  for (let round = 0; round < 3; round += 1) for (const tab of [...tabs, ...[...tabs].reverse()]) {
    await page.getByRole('button', { name: tab, exact: true }).tap()
    const shown = (await program.count()) === 1
    const labels = [...new Set((await page.locator('section[aria-labelledby=articles-heading] li span span:first-child').allInnerTexts()).map((t) => t.split(' · ')[0]))]
    const heading = await page.locator('#articles-heading').innerText()
    const card = page.locator('[data-health-card]')
    const cardId = (await card.count()) === 1 ? await card.getAttribute('data-health-card') : null
    const cardHref = cardId ? (await card.getAttribute('href'))?.replace(/\/$/, '') : null
    const duplicate = tab !== '전체' && tab !== '구강' && (await page.locator('section[aria-labelledby=articles-heading] a').evaluateAll((links, href) => links.some((a) => a.getAttribute('href')?.replace(/\/$/, '') === href), cardHref))
    if (cardId !== cards[tab] || cardHref !== destinations[tab] || duplicate) wrong.push(`카드 ${tab}:${cardId}/${cardHref}/중복:${duplicate}`)
    if (shown !== (tab === '구강') || (tab !== '전체' && (labels.length !== 1 || labels[0] !== heading)) || (rows[tab] && labels[0] !== rows[tab])) wrong.push(`${tab}:${shown}/${labels}/${heading}`)
  }
  check(`카테고리 ${tabs.length}개를 3회 왕복해도 해당 글·카드·링크만 표시`, wrong.length === 0, wrong.slice(0, 4).join(' | ') || tabs.join('·'))
  await page.goto(url); await nav(page, '건강'); check('다시 열면 전체에서 시작하고 프로그램 카드 없음', (await program.count()) === 0 && (await page.getByRole('button', { name: '전체' }).getAttribute('aria-pressed')) === 'true')
  await goSettings(page)
  const icons = await page.evaluate(() => [...document.querySelectorAll('main section')].flatMap((s) => [...s.querySelectorAll(':scope > div > *')]).map((row) => { const chip = row.firstElementChild, svg = chip.querySelector('svg'), a = chip.getBoundingClientRect(), b = row.getBoundingClientRect(); return { name: row.innerText.split('\n')[0], ok: Boolean(svg) && svg.getBoundingClientRect().width === 19 && svg.getAttribute('stroke-width') === '2' && a.width === 40 && Math.round(a.left - b.left) === 16 && Math.abs(a.top + a.height / 2 - b.top - b.height / 2) < 1.5 } }))
  check('설정의 모든 줄에 같은 크기·굵기·위치의 아이콘', icons.length >= 10 && icons.every((i) => i.ok), icons.filter((i) => !i.ok).map((i) => i.name).join() || `${icons.length}줄`)
  await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/settings-icons.png`, fullPage: true })
  await context.close()
})
await section('백업 안내', async () => {
  const many = { ...LEGACY, brushSessions: Array.from({ length: 25 }, (_, i) => ({ ...LEGACY.brushSessions[0], id: `m${i}`, date: key(-i - 1) })) }
  const { page, context } = await open({ seed: many })
  await page.getByRole('link', { name: /기록 백업해 두기/ }).tap(); await at(page, '/settings'); await page.getByText('아직 백업한 적이 없어요').waitFor()
  await exportBackup(page); await page.getByText(/마지막 백업 \d+월 \d+일/).waitFor()
  await page.goto(url); check('기록이 쌓였는데 백업이 없으면 안내, 백업하면 사라짐', (await page.getByText('기록 백업해 두기').count()) === 0)
  await context.close()
  const few = await open({ seed: LEGACY }); check('기록이 적을 때는 안내하지 않음', (await few.page.getByText('기록 백업해 두기').count()) === 0); await few.context.close()
})
await section('자정을 넘긴 양치', async () => {
  const seed = { ...LEGACY, brushSessions: [] }
  const { page, context } = await open({ seed, clock: `${key()}T23:59:00+09:00` })
  await page.getByRole('link', { name: '양치 시작하기' }).tap(); await at(page, '/brush'); await page.getByRole('button', { name: '양치 시작하기' }).tap(); await page.clock.runFor(125_000)
  const s = await dbUntil(page, (d) => d.brushSessions.length === 1)
  check('23:59에 시작해 자정을 넘기면 마친 날(다음 날)로 1번만 기록', s.brushSessions.length === 1 && s.brushSessions[0].date === key(1) && s.brushSessions[0].time === '00:01', `${s.brushSessions[0]?.date} ${s.brushSessions[0]?.time}`)
  await context.close()
})
await section('배지', async () => {
  const run = (days) => days.map((d, i) => ({ ...LEGACY.brushSessions[0], id: `x${i}`, date: key(-d) }))
  for (const [name, days, text] of [
    ['연속 5일(어제까지)', [1, 2, 3, 4, 5], '7일 스마일까지 연속 2일 남았어요'],
    ['5일 이어 가다 끊긴 뒤 오늘 1일', [0, 10, 11, 12, 13, 14], '7일 스마일까지 연속 6일 남았어요'],
    ['끊긴 상태', [10, 11, 12, 13, 14], '7일 스마일까지 연속 7일 남았어요'],
    ['7일 달성', [0, 1, 2, 3, 4, 5, 6], '30일 스마일까지 연속 23일 남았어요'],
  ]) {
    const { page, context } = await open({ seed: { ...LEGACY, brushSessions: run(days) } })
    const shown = await page.getByText(text).count()
    await nav(page, '우리집'); await at(page, '/ourhome')
    const earned = await page.getByText(/배지, 획득$/).count()
    check(`${name}: ${text}`, shown === 1 && earned === (days.length >= 7 ? 2 : 1) && (await page.getByText(text).count()) === 1, `획득 ${earned}개`)
    await context.close()
  }
})
await section('기록 수정·찾기·내보내기', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await nav(page, '기록'); await at(page, '/record'); await page.getByRole('tab', { name: '찾기' }).tap()
  await page.getByText('기록 11개').waitFor(); await page.getByLabel('기록 검색').fill('목욕'); await page.getByText('기록 1개').waitFor(); check('낱말로 찾기', true)
  await page.screenshot({ path: `${OUT}/record-search.png` })
  await page.getByRole('button', { name: '몸무게 기록 자세히 보기' }).tap(); await sheet(page).getByRole('button', { name: '이 기록 수정' }).tap()
  await sheet(page).getByText('몸무게 기록 수정').waitFor(); await page.getByLabel('몸무게', { exact: true }).fill('4.6'); await sheet(page).getByRole('button', { name: '수정 저장하기' }).tap()
  const s = await dbUntil(page, (d) => d.records.find((r) => r.id === 'r2').value === '4.6')
  check('기록 수정: 값만 바뀌고 날짜·메모·개수는 유지', s.records.length === 3 && s.records[1].detail === '목욕 후 🐶' && s.records[1].date === LEGACY.records[1].date)
  await page.getByLabel('기록 검색').fill(''); await page.getByRole('button', { name: '사진', exact: true }).tap(); await page.getByText('기록 1개').waitFor()
  await page.getByRole('button', { name: '30일' }).tap(); await page.getByRole('button', { name: '모두', exact: true }).tap()
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '표 파일로 저장' }).tap()])
  const csv = readFileSync(await d.path(), 'utf8')
  check('CSV: 한글 표시용 BOM·머리글·11줄', csv.startsWith('\uFEFF"날짜","시간","종류","내용","메모"') && csv.trim().split('\r\n').length === 12 && csv.includes('4.6 kg'))
  await context.close()
})
await section('사진 품질·습관 안내', async () => {
  // 사진처럼 밝기가 고루 섞인 시험용 그림(가는 털 모양의 선)을 만들어 밝기·흐림만 바꾼다.
  const variant = async (filter) => Buffer.from((await maker.evaluate((f) => {
    const make = () => { const c = Object.assign(document.createElement('canvas'), { width: 1100, height: 825 }); return [c, c.getContext('2d')] }
    const [src, a] = make(); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    a.fillStyle = '#8a7a68'; a.fillRect(0, 0, 1100, 825)
    for (let i = 0; i < 9000; i += 1) { const v = 60 + rnd() * 150; a.strokeStyle = `rgb(${v},${v * 0.9},${v * 0.78})`; a.lineWidth = 1 + rnd() * 3; a.beginPath(); const x = rnd() * 1100, y = rnd() * 825; a.moveTo(x, y); a.lineTo(x + rnd() * 40 - 20, y + rnd() * 50); a.stroke() }
    const [out, b] = make(); b.filter = f; b.drawImage(src, 0, 0); return out.toDataURL('image/jpeg', 0.92)
  }, filter)).split(',')[1], 'base64')
  const { page, context } = await open({ seed: { ...LEGACY, brushSessions: LEGACY.brushSessions.map((b) => ({ ...b, time: '08:10' })), records: [...LEGACY.records, { ...LEGACY.records[2], id: 'g1', petId: 'pet_a' }] } })
  check('관찰 기록에 맞춘 글과 이유 표시', await page.getByText('최근 잇몸 관찰에 맞춰 골랐어요').isVisible())
  await page.getByRole('button', { name: '이 시간으로 맞추기' }).tap()
  check('평소 양치 시각으로 시간 맞추기', (await dbUntil(page, (d) => d.settings.brushTime === '08:10')).settings.brushTime === '08:10' && (await page.getByRole('button', { name: '이 시간으로 맞추기' }).count()) === 0)
  await nav(page, '촬영'); await at(page, '/check')
  for (const [name, filter, text] of [['보통 사진', 'none', null], ['어두운 사진', 'brightness(0.15)', /어두워 보여요/], ['과하게 밝은 사진', 'brightness(3)', /빛이 너무 강해/], ['흐린 사진', 'blur(14px)', /흔들렸거나 초점/]]) {
    await page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('q.jpg', await variant(filter)))
    await sheet(page).getByText('앞니 사진 확인').waitFor()
    const notes = await sheet(page).getByRole('status').allInnerTexts()
    check(`${name}: ${text ? '안내' : '안내 없음'}`, text ? notes.length === 1 && text.test(notes[0]) : notes.length === 0, notes.join())
    if (name === '어두운 사진') await page.screenshot({ path: `${OUT}/photo-quality.png` })
    await sheet(page).getByRole('button', { name: '닫기' }).tap(); await sheet(page).waitFor({ state: 'detached' })
  }
  await context.close()
})
await section('오류 화면·한국어', async () => {
  const { page, context } = await open({ seed: LEGACY }); const before = problems.length
  await page.evaluate(() => { window.__m = Date.prototype.getDay; Date.prototype.getDay = () => { throw new Error('시험용 오류') } })
  await nav(page, '기록'); await page.getByText('화면을 여는 중 문제가 생겼어요').waitFor(); await page.screenshot({ path: `${OUT}/error.png` })
  check('화면 오류: 안내와 다시 시도·홈 단추', (await page.getByRole('button', { name: '홈으로 가기' }).isVisible()))
  await page.evaluate(() => { Date.prototype.getDay = window.__m }); await page.getByRole('button', { name: '다시 시도' }).tap()
  await page.getByText('화면을 여는 중 문제가 생겼어요').waitFor({ state: 'detached' }); check('다시 시도하면 화면이 돌아오고 기록 유지', (await readDb(page)).pets.length === 2)
  await page.goto(`${url}/404.html`); await page.getByText('페이지를 찾을 수 없어요').waitFor(); await page.screenshot({ path: `${OUT}/not-found.png` })
  await page.getByRole('link', { name: '홈으로 가기' }).tap(); await page.getByText('보리의 오늘도 함께해요.').waitFor(); check('없는 주소: 안내 화면에서 홈으로 복귀', true)
  problems.splice(before)
  await visitPath(page, '/nearby'); check('검색어 조사: 병원 → 을', /병원’을|과’를/.test(await page.locator('main').innerText()), (await page.locator('main').innerText()).match(/‘[^’]*’./)?.[0])
  await context.close()
  const blocked = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true }); const stuck = await blocked.newPage()
  await stuck.addInitScript(() => { IDBFactory.prototype.open = () => ({}) }); await stuck.goto(url)
  await stuck.getByRole('button', { name: '다시 시도' }).waitFor({ timeout: 20_000 }); check('저장소가 응답하지 않으면 10초 뒤 안내(무한 로딩 방지)', true); await blocked.close()
})
await section('글자 200%', async () => {
  const { page, context } = await open({ seed: LEGACY }); const bad = []
  for (const path of ['/', '/record', '/check', '/health', '/ourhome', '/settings', '/brush', '/report', '/nearby', '/consult', '/health/program', '/pets/new', '/health/why-tartar-forms']) {
    await visitPath(page, path); await page.waitForTimeout(300)
    const over = await page.evaluate(() => { const all = [...document.body.querySelectorAll('*')]; const sizes = all.map((el) => parseFloat(getComputedStyle(el).fontSize)); all.forEach((el, i) => { if (el.style) el.style.fontSize = `${sizes[i] * 2}px` })
      const links = [...document.querySelectorAll('nav[aria-label="주요 메뉴"] a')].map((a) => a.getBoundingClientRect())
      const wide = all.filter((el) => { const b = el.getBoundingClientRect(); if (!b.width || b.right <= 360.5) return false; for (let p = el.parentElement; p; p = p.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflowX)) return false; return true }); const squeezed = all.filter((el) => el.children.length === 0 && el.textContent.trim().length > 3 && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().width < 40 && el.getBoundingClientRect().height > 100)
      return { over: Math.max(document.documentElement.scrollWidth, innerWidth) - 360, nav: links.every((b) => b.left >= -0.5 && b.right <= 360.5), wide: wide.filter((el) => { for (let p = el; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return false; return true }).slice(0, 5).map((el) => `${el.tagName}.${String(el.className).slice(0, 60)}:${el.textContent.slice(0, 12)}`), squeezed: squeezed.map((el) => el.textContent.slice(0, 12)) } })
    await page.screenshot({ path: `${OUT}/large-${path.replaceAll('/', '_')}.png` })
    if (over.over > 0 || !over.nav || over.squeezed.length) bad.push(`${path} ${JSON.stringify(over)}`)
    await page.goto(url); await page.getByText('보리의 오늘도 함께해요.').waitFor()
  }
  check('글자를 200%로 키워도 13개 화면이 옆으로 넘치지 않음 (글자 크기만 2배로 한 재현)', bad.length === 0, bad.join(' / ')); await context.close()
})
await section('저장 실패 안내', async () => {
  const { page, context } = await open({ seed: LEGACY })
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError') } })
  await page.getByRole('button', { name: '이미 양치했어요' }).tap(); await toast(page, '기기에 기록을 저장하지 못했어요')
  await nav(page, '우리집'); await page.getByRole('button', { name: '함께하기' }).tap(); await toast(page, '기기에 기록을 저장하지 못했어요')
  check('저장에 실패하면 매번 실패로 안내 (완료 문구가 남지 않음)', (await page.getByRole('status').filter({ hasText: '함께할게요' }).count()) === 0)
  await context.close()
})
await section('모든 버튼·링크', async () => {
  // 화면마다 보이는 버튼을 하나씩 눌러 주소·화면·저장 값·파일 선택창·새 창 중 하나라도 반응하는지 본다.
  const dead = [], broken = new Set(), seen = new Set()
  let pressed = 0
  for (const path of ['/', '/record', '/check', '/health', '/ourhome', '/health/program', '/nearby', '/consult', '/report', '/settings', '/brush', '/pets/new', '/pets/edit?id=pet_a', '/health/why-bad-breath']) {
    const { page, context } = await open({ seed: LEGACY, permissions: ['clipboard-read', 'clipboard-write'] })
    let reacted = 0
    page.on('filechooser', () => { reacted += 1 }); page.on('download', () => { reacted += 1 }); context.on('page', (p) => { reacted += 1; void p.close() })
    const visit = () => visitPath(page, path)
    await visit()
    for (const href of await page.locator('a[href]').evaluateAll((els) => els.map((el) => el.getAttribute('href')))) {
      if (!href.startsWith('/')) continue
      const file = href.split(/[?#]/)[0].replace(/\/$/, '')
      if (!existsSync(`out${file}/index.html`)) broken.add(`${path} → ${href}`)
    }
    const target = () => page.locator('button:visible:not([disabled])')
    const total = await target().count()
    seen.add(await page.locator('main h1, main h2').first().innerText())
    for (let i = 0; i < total; i += 1) {
      const button = target().nth(i)
      if (!(await button.count())) break
      const name = (await button.getAttribute('aria-label')) || (await button.innerText()).replace(/\s+/g, ' ').trim()
      const chosen = (await button.getAttribute('aria-pressed')) === 'true' || (await button.getAttribute('aria-selected')) === 'true' || (await button.getAttribute('aria-checked')) === 'true' && (await button.getAttribute('role')) === 'radio'
      const snap = async () => page.url() + (await page.evaluate(() => document.body.innerHTML)) + JSON.stringify(await readDb(page))
      const was = await snap(); const count = reacted
      await button.click({ timeout: 3000 }).catch((e) => dead.push(`${path}: ${name} (누를 수 없음: ${String(e.message).split('\n')[0]})`))
      pressed += 1
      let ok = false
      for (let k = 0; k < 8 && !ok; k += 1) { await page.waitForTimeout(100); ok = reacted > count || (await snap()) !== was }
      if (!ok && !chosen) dead.push(`${path}: ${name}`)
      await visit()
    }
    await context.close()
  }
  check('화면 14개를 실제로 열어 점검 (등록·수정은 제목이 같음)', seen.size === 13, [...seen].map((t) => t.replace(/\s+/g, ' ')).join(' | '))
  check('화면 안의 모든 링크가 실제 화면으로 이어짐', broken.size === 0, [...broken].join(' / '))
  check('눌러도 반응 없는 버튼 없음', dead.length === 0, dead.length ? dead.join(' / ') : `버튼 ${pressed}개`)
})
await section('접근성', async () => {
  const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
  const found = new Map()
  let screens = 0
  const audit = async (page, name) => {
    await page.waitForTimeout(900); await page.evaluate(axe); screens += 1
    for (const v of await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((x) => [x.id, x.impact, x.nodes.slice(0, 6).map((n) => `${n.html.slice(0, 140)} ${(n.any[0]?.message ?? '').slice(0, 150)}`), x.nodes.length]))) found.set(`${name} ${v[0]}`, v)
  }
  const { page, context } = await open({ seed: LEGACY })
  for (const path of ['/', '/record', '/check', '/health', '/ourhome', '/health/program', '/nearby', '/consult', '/report', '/settings', '/brush', '/pets/new', '/pets/edit?id=pet_a', '/health/why-bad-breath']) { await visitPath(page, path); await audit(page, path) }
  // 탭을 바꾸거나 시트를 열어야 보이는 화면
  await visitPath(page, '/'); await page.getByRole('button', { name: '월간' }).tap(); await audit(page, '가든 월간'); await page.getByRole('button', { name: '연간' }).tap(); await audit(page, '가든 연간')
  await page.getByRole('button', { name: '이미 양치했어요' }).tap(); await page.waitForTimeout(3200); await audit(page, '양치한 홈')
  await visitPath(page, '/record'); await page.getByRole('tab', { name: '통계' }).tap(); await audit(page, '통계'); await page.getByRole('tab', { name: '찾기' }).tap(); await audit(page, '찾기')
  await page.getByRole('tab', { name: '일지' }).tap(); await page.getByRole('button', { name: '기록 추가', exact: true }).tap(); await audit(page, '기록 종류 시트'); await sheet(page).getByRole('button', { name: '잇몸' }).tap(); await sheet(page).getByRole('button', { name: '기록 저장하기' }).tap(); await audit(page, '잇몸 기록 시트')
  await visitPath(page, '/check'); await page.getByLabel('앨범에서 미소 사진 선택').setInputFiles(file('a.jpg', clay)); await sheet(page).waitFor(); await audit(page, '사진 확인 시트')
  await visitPath(page, '/settings'); await page.getByRole('button', { name: '개인정보처리방침' }).tap(); await audit(page, '처리방침 시트')
  await visitPath(page, '/brush'); await page.getByRole('button', { name: '양치 시작하기' }).tap(); await audit(page, '양치 중')
  await context.close()
  const fresh = await open()
  await audit(fresh.page, '첫 실행'); await fresh.page.goto(`${url}/?demo=1`); await fresh.page.getByText('예시 체험 중이에요').waitFor(); await audit(fresh.page, '예시 홈')
  await fresh.context.close()
  writeFileSync(`${OUT}/axe.json`, JSON.stringify([...found], null, 1))
  const count = (test) => [...found].filter(([, v]) => test(v[0]))
  check('WCAG 2 A·AA 자동 검사 (색 대비 제외)', count((id) => id !== 'color-contrast').length === 0, `${screens}개 화면 ${count((id) => id !== 'color-contrast').map(([k]) => k).join(' / ')}`)
  const low = count((id) => id === 'color-contrast')
  check('글자 색 대비 WCAG AA(4.5:1) 충족', low.length === 0, `미달 ${low.reduce((n, [, v]) => n + v[3], 0)}곳 ${low.map(([k]) => k.replace(' color-contrast', '')).join(', ')}`)
})

// ---- 3. 모바일 화면 -------------------------------------------------------
await section('모바일 화면', async () => {
  for (const width of [320, 360, 390, 412]) {
    const { page, context } = await open({ width, height: width === 320 ? 568 : 800, seed: LEGACY, insets: { top: 40, bottom: 24, topMax: 40, bottomMax: 24 } })
    const wide = [], tiny = new Set(), bars = []
    const visit = async (name) => {
      await page.waitForTimeout(500)
      const bar = await page.evaluate((innerWidth) => { const n = document.querySelector('nav[aria-label="주요 메뉴"]'); if (!n) return null; const out = [n, ...n.querySelectorAll('a')].map((el) => el.getBoundingClientRect()); return { ok: out.every((b) => b.left >= -0.5 && b.right <= innerWidth + 0.5 && b.width > 40) && Math.abs(out[0].left + out[0].right - innerWidth) < 1, tabs: out.length - 1 } }, width)
      if (bar) bars.push([name, bar.ok && bar.tabs === 5])
      const report = await page.evaluate((width) => ({
        // 모바일 모드에서는 넘친 만큼 innerWidth도 늘어나므로 실제 기기 너비와 비교한다.
        over: Math.max(document.documentElement.scrollWidth, innerWidth) - width,
        small: [...document.querySelectorAll('button,a[href],input:not([type=file]),select,[role=switch]')].filter((el) => el.checkVisibility() && getComputedStyle(el, '::before').content !== '""' && !el.closest('.sr-only') && !el.className.includes?.('sr-only')).map((el) => [el.getAttribute('aria-label') || el.innerText.slice(0, 14).trim() || el.id, el.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && (r.height < 36 || r.width < 31)).map(([n, r]) => `${n} ${Math.round(r.width)}×${Math.round(r.height)}`),
      }), width)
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
    for (const [link, path] of [[/양치 적응/, '/health/program'], [/동물병원 찾기/, '/nearby'], [/상담 질문/, '/consult']]) {
      if (path === '/health/program') await page.getByRole('button', { name: '구강', exact: true }).tap()
      await page.getByRole('link', { name: link }).tap(); await at(page, path); await visit(path.split('/').pop()); await page.goBack(); await at(page, '/health')
    }
    await nav(page, '우리집'); await at(page, '/ourhome'); await visit('ourhome')
    await page.getByRole('link', { name: '설정', exact: true }).tap(); await at(page, '/settings'); await visit('settings'); await page.goBack(); await at(page, '/ourhome')
    await page.getByRole('link', { name: '보리 정보 수정' }).tap(); await at(page, '/pets/edit'); await visit('pet-edit'); await page.goBack(); await at(page, '/ourhome')
    await nav(page, '홈'); await at(page, '/'); await page.getByRole('link', { name: '양치 시작하기' }).tap(); await at(page, '/brush'); await visit('brush')
    const slugs = readdirSync('out/health', { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'program').map((d) => d.name)
    for (const slug of slugs) { await visitPath(page, `/health/${slug}`); await visit(`article-${slug}`) }
    if (slugs.length !== 15) wide.push(`건강 글 ${slugs.length}편`)
    check(`${width}px: 탭바 5개 메뉴가 모두 화면 안, 가운데 정렬`, bars.length >= 5 && bars.every(([, ok]) => ok), `${bars.length}개 화면`)
    check(`${width}px: 앱 화면 15개와 건강 글 15편에서 가로 넘침 없음`, wide.length === 0, wide.join(', '))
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
  check('백업을 Documents/PAWSMILE에 나눠 저장·기록 수 일치', /PAWSMILE\/pawsmile-backup-\d{8}\.json$/.test(exported.name) && countsMatch(JSON.parse(exported.text).state, await readDb(page)), `${(exported.text.length / 1e6).toFixed(1)}MB, ${exported.parts}조각`)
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
check('사용자가 누른 외부 링크 외에 인터넷 요청 없음', external.every((u) => u.startsWith('https://chatgpt.com/') || u.startsWith('https://pawsmile-web.pages.dev')), `${external.length}건 (상담·공식 웹사이트 버튼)`)
const absent = missing.filter((path) => path !== '/favicon.ico') // 시험용으로 SVG 파일을 직접 열 때 브라우저가 보내는 요청
check('누락된 앱 파일 요청 없음', absent.length === 0, [...new Set(absent)].join(', '))
check('화면 오류·콘솔 오류 없음', problems.length === 0, [...new Set(problems)].slice(0, 8).join(' || '))
writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2))
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} 통과`)
await browser.close(); server.close()
process.exit(failed.length ? 1 : 0)
