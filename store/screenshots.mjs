// 사용법: pnpm build:app && node store/screenshots.mjs
// 실제 앱 화면을 1080×1920으로 찍는다. 기록은 예시이고 강아지 사진은 AI 생성 이미지다. 실제 병원 이름·전화번호가 보이는 부분은 찍지 않는다.
import { chromium } from 'playwright-core'
import { serve } from '../tests/serve.mjs'
const { server, url } = await serve('out')
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const context = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })
const page = await context.newPage()
const key = (d) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(Date.now() - d * 864e5)
const at = (d, t) => new Date(`${key(d)}T${t}:00+09:00`).toISOString()
const days = [...Array(13).keys(), ...[14, 15, 17, 18, 19, 20, 22, 23, 25, 26, 27, 29, 30, 33, 34, 36, 37, 40, 41, 44, 45, 48, 52, 55, 59, 60, 66, 70, 75, 81]]
const seed = {
  version: 1, onboardedAt: at(90, '09:00'), heroPhoto: null, caregiverName: '보리네', activePetId: 'p', smilePhotos: [], programProgress: { p: ['p1', 'p2', 'p3'] },
  pets: [{ id: 'p', name: '보리', breed: '말티즈', gender: 'male', birthDate: '2021-04-10', weightKg: 4.2, size: 'small', neutered: 'yes', photo: { kind: 'character', color: 'oat' }, createdAt: at(90, '09:00'), updatedAt: at(90, '09:00') }],
  brushSessions: days.map((d, i) => ({ id: `b${i}`, petId: 'p', date: key(d), time: '20:30', startedAt: at(d, '20:28'), completedAt: at(d, '20:30'), durationSec: 120, manual: false })),
  records: [['weight', '4.1', 60, ''], ['weight', '4.2', 30, ''], ['weight', '4.2', 3, ''], ['gum', 'healthy', 0, ''], ['breath', 'mild', 0, ''], ['vet', '정기 검진', 21, '다음 검진 일정 확인'], ['note', '', 0, '산책 후 물을 잘 마셨어요.']].map(([type, value, d, detail], i) => ({ id: `r${i}`, petId: 'p', date: key(d), time: '19:0' + i, type, value, detail, createdAt: at(d, '19:00') })),
  settings: { soundEnabled: true, musicEnabled: false, brushTime: '20:30', notificationsEnabled: false },
}
await page.goto(`${url}/icon.svg`); await page.evaluate((s) => localStorage.setItem('pawsmile.app.v1', s), JSON.stringify(seed))
await page.goto(url); await page.getByText('보리의 오늘도').waitFor()
const shot = async (name) => { await page.waitForTimeout(1200); await page.screenshot({ path: `store/screenshots/${name}.png` }) }
const top = (selector, gap = 16) => page.evaluate(([s, g]) => { const el = document.querySelector(s); scrollTo(0, el.getBoundingClientRect().top + scrollY - g) }, [selector, gap])
const nav = (name) => page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name, exact: true }).tap()
await shot('1-home')
await top('[aria-labelledby=smile-garden-heading]'); await shot('3-smile-garden')
await nav('기록'); await page.getByRole('tab', { name: '일지' }).waitFor(); await shot('4-diary')
await page.getByRole('tab', { name: '통계' }).tap(); await top('[aria-labelledby=stats-brushing-heading]'); await shot('5-stats')
await page.getByRole('link', { name: /건강 리포트/ }).tap(); await page.locator('article').waitFor(); await top('article', 80); await shot('6-report')
await page.getByRole('button', { name: '뒤로 가기' }).tap(); await nav('건강'); await page.getByRole('button', { name: '구강', exact: true }).tap(); await page.getByRole('link', { name: /양치 적응/ }).tap(); await shot('7-program')
await page.getByRole('button', { name: '뒤로 가기' }).tap(); await page.getByRole('link', { name: /동물병원 찾기/ }).tap(); await page.getByLabel('지역 이름').waitFor(); await shot('8-hospital')
await page.getByRole('button', { name: '뒤로 가기' }).tap(); await nav('홈'); await page.getByRole('link', { name: /한 번 더 양치하기/ }).tap(); await page.getByRole('button', { name: '양치 시작하기' }).tap(); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(33_000); await shot('2-timer')
// 그래픽 이미지 1024×500: 앱의 브랜드 색·치아 마크·글꼴만 사용
if (process.env.GRAPHIC === '1') {
const g = await (await browser.newContext({ viewport: { width: 1024, height: 500 } })).newPage()
await g.goto(url); await g.waitForTimeout(800)
await g.evaluate(() => { document.body.innerHTML = `<div style="width:1024px;height:500px;background:#365c48;display:flex;align-items:center;gap:56px;padding:0 90px;box-sizing:border-box;color:#fff"><img src="/icon.svg" style="width:170px;height:170px;border-radius:44px;background:#fff1;border:2px solid #ffffff40"><div><div style="font:800 64px var(--font-sans);letter-spacing:-.05em">PAWSMILE</div><div style="font:34px/1.5 'Gowun Batang',serif;margin-top:14px">매일의 양치,<br><span style="color:#e9cba5">더 오래 함께하는 시간.</span></div></div></div>` })
await g.waitForTimeout(1000); await g.screenshot({ path: 'store/feature-graphic-1024x500.png' })
}
await browser.close(); server.close()
