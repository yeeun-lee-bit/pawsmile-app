// 사용법: node scripts/icons.mjs — public/icon.svg의 발바닥으로 Android·iOS·웹·스토어 아이콘을 모두 만든다.
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const BG = '#1D3125'
const paw = readFileSync('public/icon.svg', 'utf8').match(/<g[\s\S]*<\/g>/)[0]
/** size 정사각형 가운데에 발바닥을 ratio(발바닥 너비/전체) 크기로 그린다. 발바닥은 viewBox에서 약 40×39이다. */
const draw = (size, ratio, back = '') => {
  const s = (size * ratio) / 40
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${back}<g transform="translate(${size / 2 - 32 * s} ${size / 2 - 32.1 * s}) scale(${s})">${paw}</g></svg>`
}
const full = (n) => `<rect width="${n}" height="${n}" fill="${BG}"/>`
const jobs = []
for (const [dpi, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const dir = `android/app/src/main/res/mipmap-${dpi}`
  const n = 48 * k
  jobs.push([`${dir}/ic_launcher.png`, n, draw(n, 0.64, `<rect width="${n}" height="${n}" rx="${n * 0.25}" fill="${BG}"/>`)])
  jobs.push([`${dir}/ic_launcher_round.png`, n, draw(n, 0.6, `<circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}" fill="${BG}"/>`)])
  jobs.push([`${dir}/ic_launcher_foreground.png`, 108 * k, draw(108 * k, 0.43)]) // 보이는 72dp 기준 약 64%
}
const ios = 'ios/App/App/Assets.xcassets'
jobs.push([`${ios}/AppIcon.appiconset/AppIcon-512@2x.png`, 1024, draw(1024, 0.64, full(1024)), true])
for (const n of ['', '-1', '-2']) jobs.push([`${ios}/Splash.imageset/splash-2732x2732${n}.png`, 2732, draw(2732, 0.11, full(2732)), true])
jobs.push(['public/apple-icon.png', 180, draw(180, 0.64, full(180)), true])
jobs.push(['public/icon-192.png', 192, draw(192, 0.5, full(192)), true])
jobs.push(['public/icon-512.png', 512, draw(512, 0.5, full(512)), true]) // maskable 안전 영역
jobs.push(['store/play-icon-512.png', 512, draw(512, 0.62, full(512)), true])

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await browser.newPage()
for (const [path, size, svg, opaque] of jobs) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>html,body{margin:0;background:${opaque ? BG : 'transparent'}}svg{display:block}</style>${svg}`)
  mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true })
  writeFileSync(path, await page.screenshot({ omitBackground: !opaque }))
}
await browser.close()

// 알림 아이콘과 테마 아이콘용 단색 벡터
const ellipse = (cx, cy, rx, ry, r = 0) => {
  const path = `<path android:fillColor="#FFFFFFFF" android:pathData="M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0" />`
  return r ? `<group android:pivotX="${cx}" android:pivotY="${cy}" android:rotation="${r}">${path}</group>` : path
}
const shapes = [ellipse(32, 41, 12.5, 10.5), ellipse(17.5, 29, 5, 6.5, -22), ellipse(26, 19.5, 5, 6.8, -8), ellipse(38, 19.5, 5, 6.8, 8), ellipse(46.5, 29, 5, 6.5, 22)].map((x) => `        ${x}`).join('\n')
const vector = (dp, scale) => `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${dp}dp" android:height="${dp}dp" android:viewportWidth="64" android:viewportHeight="64">
    <group android:pivotX="32" android:pivotY="32" android:scaleX="${scale}" android:scaleY="${scale}">
${shapes}
    </group>
</vector>
`
writeFileSync('android/app/src/main/res/drawable/ic_stat_pawsmile.xml', vector(24, 1.4))
writeFileSync('android/app/src/main/res/drawable/ic_launcher_monochrome.xml', vector(108, 0.69))
