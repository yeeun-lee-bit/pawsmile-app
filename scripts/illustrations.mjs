// 사용법: node scripts/illustrations.mjs
// 앱에 들어가는 그림 10장(public/images)을 앱의 강아지 캐릭터와 브랜드 색으로 그린다. 외부 이미지·글꼴을 쓰지 않는다.
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'

const P = {
  oat: { head: '#E6CFAE', ear: '#C7A477', muzzle: '#FCF5EA', patch: '#D8B98F', shade: '#D6BA92' },
  apricot: { head: '#F0C6A1', ear: '#D29A6D', muzzle: '#FDF4EB', patch: '#E3B48C', shade: '#DFAE84' },
  milk: { head: '#E9E0D3', ear: '#C6B8A6', muzzle: '#FCF9F4', patch: '#D8CCBD', shade: '#D3C6B6' },
  cocoa: { head: '#BD9878', ear: '#8C6A50', muzzle: '#F7EBDE', patch: '#A88263', shade: '#A47F62' },
}
const INK = '#3B2F26'
/** 앱의 DogCharacterSvg와 같은 얼굴. 중심 (60,62), 너비 약 100 */
function head(x, y, s, c, { eyes = 'open', mouth = 'smile', tilt = 0, gray = false } = {}) {
  const p = P[c]
  const eye = eyes === 'open'
    ? [46, 74].map((ex) => `<circle cx="${ex}" cy="61" r="4.6" fill="${INK}"/><circle cx="${ex + 1.5}" cy="59.5" r="1.5" fill="#fff"/>`).join('')
    : [46, 74].map((ex) => `<path d="M${ex - 5} 61q5 4 10 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`).join('')
  const lips = `<path d="M60 76.2c0 4-3.2 6.2-6.6 5.4M60 76.2c0 4 3.2 6.2 6.6 5.4" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`
  const tongue = mouth === 'open' ? `<path d="M52.6 81.6c1.6 9.6 13.2 9.6 14.8 0-2.6 1-5.6-.6-7.4-3-1.8 2.4-4.800 4-7.400 3Z" fill="#7A4B40"/><path d="M55.600 85.400c2-2.200 6.800-2.200 8.800 0-1.800 4.400-7 4.400-8.800 0Z" fill="#E9A595"/>` : mouth === 'smile' ? '<path d="M55.300 82.400c2.500 5.600 7 5.600 9.400 0" fill="#E9B2A2"/>' : ''
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s}) translate(-60 -62)">
<ellipse cx="24" cy="53" rx="15" ry="26" fill="${p.ear}" transform="rotate(-18 24 53)"/><ellipse cx="96" cy="53" rx="15" ry="26" fill="${p.ear}" transform="rotate(18 96 53)"/>
<ellipse cx="60" cy="62" rx="36" ry="33" fill="${p.head}"/><ellipse cx="45" cy="49" rx="14" ry="12" fill="${p.patch}" opacity=".55"/><ellipse cx="75" cy="50" rx="11" ry="9" fill="${p.patch}" opacity=".35"/>
<ellipse cx="60" cy="79" rx="21" ry="15" fill="${gray ? '#F3EFE9' : p.muzzle}"/>${gray ? '<path d="M41 52q5-4 10-1M69 51q5-3 10 1" fill="none" stroke="#F3EFE9" stroke-width="3" stroke-linecap="round"/>' : ''}
${eye}${tongue}<ellipse cx="60" cy="71.500" rx="6.400" ry="4.600" fill="${INK}"/><ellipse cx="58.200" cy="70.100" rx="1.800" ry="1.100" fill="#fff" opacity=".5"/>${lips}
<ellipse cx="35" cy="74" rx="6" ry="4" fill="#E7A98F" opacity=".32"/><ellipse cx="85" cy="74" rx="6" ry="4" fill="#E7A98F" opacity=".32"/></g>`
}
/** 정면으로 앉은 몸. (x, y)는 발바닥 가운데 */
function sit(x, y, s, c, face = {}) {
  const p = P[c]
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="70" ry="9" fill="#24372c" opacity=".12"/>
<path d="M44-30c26 4 38-14 30-34-3-7-11-4-9 3 3 11-6 17-19 13Z" fill="${p.ear}"/>
<path d="M-46-14c-8-46 4-96 46-96s54 50 46 96c-2 11-90 11-92 0Z" fill="${p.head}"/><ellipse cx="-36" cy="-17" rx="22" ry="18" fill="${p.shade}"/><ellipse cx="36" cy="-17" rx="22" ry="18" fill="${p.shade}"/>
<ellipse cx="0" cy="-66" rx="24" ry="34" fill="${p.muzzle}" opacity=".9"/>
<rect x="-26" y="-58" width="22" height="58" rx="11" fill="${p.head}"/><rect x="4" y="-58" width="22" height="58" rx="11" fill="${p.head}"/>
<ellipse cx="-16" cy="-5" rx="15" ry="8" fill="${p.muzzle}"/><ellipse cx="16" cy="-5" rx="15" ry="8" fill="${p.muzzle}"/>
<path d="M-20-6v4M-13-6v4M12-6v4M19-6v4" stroke="${p.ear}" stroke-width="1.600" stroke-linecap="round"/>
<path d="M-31-101q31 15 62 0l-2 9q-29 13-58 0Z" fill="#7D9B83"/><circle cx="0" cy="-88" r="6" fill="#E9CBA5"/></g>${head(x, y - 138 * s, 1.12 * s, c, face)}`
}
/** 옆으로 엎드린 몸. (x, y)는 가슴 아래 */
function lie(x, y, s, c, face) {
  const p = P[c]
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="60" cy="2" rx="150" ry="10" fill="#24372c" opacity=".1"/><path d="M196-22c24-2 30-24 18-36-6-5-12 2-8 8 5 9-2 15-14 14Z" fill="${p.ear}"/>
<path d="M-30 0c-10-52 40-84 120-80 74 3 118 34 112 80Z" fill="${p.head}"/><ellipse cx="164" cy="-26" rx="38" ry="28" fill="${p.shade}"/><rect x="130" y="-15" width="66" height="17" rx="8.500" fill="${p.muzzle}"/>
<rect x="-62" y="-16" width="84" height="18" rx="9" fill="${p.muzzle}"/><rect x="-6" y="-16" width="84" height="18" rx="9" fill="${p.shade}"/></g>${head(x - 4 * s, y - 62 * s, 1.1 * s, c, face)}`
}
const leaf = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="#8FA98C"><path d="M0 0c-26-22-28-58-8-88 22 24 28 60 8 88Z"/><path d="M4-4c10-30 34-48 62-50-4 32-28 52-62 50Z" fill="#A8BFA5"/><path d="M-6-4c-12-26-36-40-60-38 4 28 30 44 60 38Z" fill="#7D9B83"/></g>`
const pot = (x, y, s) => `${leaf(x, y - 58 * s, s)}<path d="M${x - 34 * s} ${y - 62 * s}h${68 * s}l${-8 * s} ${62 * s}h${-52 * s}Z" fill="#E3C39B"/><rect x="${x - 38 * s}" y="${y - 70 * s}" width="${76 * s}" height="${14 * s}" rx="${6 * s}" fill="#D9B589"/>`
const brush = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-8" y="-6" width="190" height="14" rx="7" fill="#5B7B65"/><rect x="-70" y="-5" width="74" height="12" rx="6" fill="#7D9B83"/><path d="M-66-5h52v-19q-26-7-52 0Z" fill="#fff"/><path d="M-57-6v-17M-46-6v-19M-35-6v-19M-24-6v-17" stroke="#DCE5D8" stroke-width="3"/><path d="M-60-26q8-14 20-7 12-9 20 7Z" fill="#CFE0D3"/></g>`
const towel = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="0" width="120" height="150" rx="10" fill="#A8BFA5"/><path d="M0 112h120M0 126h120" stroke="#E9F0E6" stroke-width="6"/><path d="M60 0v104" stroke="#93AD90" stroke-width="3" opacity=".6"/></g>`
const spark = (x, y, s, f = '#fff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-16c2 10 6 14 16 16-10 2-14 6-16 16-2-10-6-14-16-16 10-2 14-6 16-16Z" fill="${f}"/>`
const sun = (points, o = 0.45) => `<polygon points="${points}" fill="#FFFDF6" opacity="${o}"/>`
const room = (w, h, floor, wall = '#DDE7D8', wood = '#EBD9BE') => `<rect width="${w}" height="${h}" fill="${wall}"/><rect y="${floor}" width="${w}" height="${h - floor}" fill="${wood}"/><rect y="${floor - 16}" width="${w}" height="16" fill="#F7F3EA"/>`
const boards = (w, h, floor) => Array.from({ length: 5 }, (_, i) => `<path d="M0 ${floor + 30 + i * i * 13 + i * 26}H${w}" stroke="#DEC8A6" stroke-width="2.500" opacity=".7"/>`).join('')
const window_ = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#F7F3EA"/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="${w / 2 - 14}" fill="#FFF9EA"/><path d="M${x + w / 2} ${y + 14}v${h - 28}M${x + 14} ${y + h * 0.55}h${w - 28}" stroke="#F0E8D8" stroke-width="8"/>`

const scenes = {
  'hero-dog': [864, 1152, () => `${room(864, 1152, 640)}${boards(864, 1152, 640)}${window_(70, 60, 190, 360)}${sun('250,640 620,640 760,1152 330,1152')}${pot(745, 668, 1.500)}<ellipse cx="450" cy="712" rx="330" ry="58" fill="#F5EDE1"/><ellipse cx="450" cy="712" rx="290" ry="46" fill="#A8BFA5" opacity=".5"/>${sit(450, 716, 2.350, 'oat', { mouth: 'open' })}`],
  'welcome-dog': [864, 1152, () => `${room(864, 1152, 830, '#EEF2E9', '#E9D7BB')}${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${470 + i * 60}H864" stroke="#DEE8DA" stroke-width="3"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 108} 470V814" stroke="#DEE8DA" stroke-width="3"/>`).join('')}${boards(864, 1152, 830)}<circle cx="430" cy="300" r="190" fill="#F5EDE1"/><circle cx="430" cy="300" r="166" fill="#FFFDF8"/>${sun('300,190 390,140 560,420 470,460', 0.9)}<rect x="560" y="560" width="304" height="22" rx="8" fill="#D9B589"/>${towel(620, 574, 1.150)}<rect x="776" y="478" width="66" height="84" rx="12" fill="#F7F3EA"/><rect x="792" y="396" width="11" height="90" rx="5" fill="#5B7B65"/><rect x="788" y="380" width="19" height="34" rx="6" fill="#fff"/><rect x="816" y="412" width="11" height="74" rx="5" fill="#D2A477"/><rect x="812" y="396" width="19" height="32" rx="6" fill="#fff"/><ellipse cx="400" cy="984" rx="310" ry="52" fill="#A8BFA5" opacity=".55"/>${sit(400, 988, 2.700, 'milk')}`],
  'smile-dog': [1100, 618, () => `<rect width="1100" height="618" fill="#E9F0E6"/><circle cx="550" cy="330" r="300" fill="#F5EDE1"/><circle cx="550" cy="330" r="238" fill="#FBF6EC"/>${pot(972, 600, 1.500)}${leaf(110, 560, 1.700, -12)}<path d="M0 560q550-70 1100 0v58H0Z" fill="#EBD9BE"/>${sit(550, 700, 2.500, 'oat', { mouth: 'open' })}${spark(318, 190, 1.700, '#E9CBA5')}${spark(790, 160, 1.300, '#A8BFA5')}${spark(824, 220, 0.800, '#E9CBA5')}`],
  'health-feature': [864, 1152, () => `${room(864, 1152, 780, '#E3ECDF', '#EBD9BE')}${boards(864, 1152, 780)}<rect x="0" y="430" width="864" height="30" fill="#F7F3EA"/><rect x="0" y="460" width="864" height="304" fill="#A8BFA5"/>${[0, 1, 2].map((i) => `<rect x="${24 + i * 280}" y="490" width="256" height="248" rx="10" fill="#9CB599"/><circle cx="${256 + i * 280}" cy="614" r="8" fill="#E9CBA5"/>`).join('')}<circle cx="430" cy="236" r="142" fill="#F7F3EA"/><circle cx="430" cy="236" r="118" fill="#FFFDF8"/><path d="M430 236V152M430 236l52 34" stroke="#365C48" stroke-width="11" stroke-linecap="round"/><path d="M430 118a118 118 0 0 1 102 177" fill="none" stroke="#E9CBA5" stroke-width="15" stroke-linecap="round"/><circle cx="430" cy="236" r="11" fill="#365C48"/>${brush(150, 322, 0.600, 104)}<rect x="104" y="336" width="78" height="96" rx="14" fill="#F5EDE1"/>${towel(690, 420, 1.250)}<ellipse cx="420" cy="1004" rx="300" ry="50" fill="#F5EDE1"/>${sit(420, 1008, 2.350, 'milk')}`],
  'health-oral': [1100, 826, () => `<rect width="1100" height="826" fill="#F5EDE1"/><circle cx="470" cy="440" r="390" fill="#EFE1CB"/><path d="M0 770q550-90 1100 0v56H0Z" fill="#A8BFA5"/>${sit(470, 1010, 3.900, 'oat', { mouth: 'open', tilt: -4 })}${brush(640, 588, 2.050, -16)}${spark(860, 250, 2.200)}${spark(930, 330, 1.200, '#A8BFA5')}${spark(806, 336, 1, '#E9CBA5')}`],
  'health-eyes': [1100, 618, () => `<rect width="1100" height="618" fill="#DDE7D8"/>${window_(70, 60, 200, 380)}${sun('190,0 520,0 900,618 480,618', 0.350)}${pot(985, 606, 1.600)}${sit(560, 900, 4.050, 'cocoa')}${spark(850, 150, 1.700)}${spark(905, 215, 1, '#E9CBA5')}`],
  'health-skin': [1100, 618, () => `${room(1100, 618, 470, '#F1EBDD', '#E6D2B3')}${window_(96, 30, 220, 380)}<ellipse cx="560" cy="560" rx="370" ry="46" fill="#A8BFA5"/>${sit(560, 566, 1.950, 'apricot', { eyes: 'closed' })}<g transform="translate(790 330) rotate(28)"><rect x="-34" y="-62" width="68" height="124" rx="28" fill="#C99B6B"/><rect x="-16" y="52" width="32" height="132" rx="16" fill="#B98A5B"/>${Array.from({ length: 6 }, (_, i) => `<path d="M-34 ${-42 + i * 17}h-22" stroke="#7A5C3E" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>${spark(352, 250, 1.600, '#E9CBA5')}${spark(394, 330, 0.900, '#A8BFA5')}${pot(1000, 520, 1.200)}`],
  'health-senior': [1100, 618, () => `${room(1100, 618, 440, '#E9E4D8', '#E6D2B3')}<circle cx="900" cy="150" r="70" fill="#FFF9EA"/>${pot(130, 470, 1.350)}<rect x="210" y="420" width="730" height="150" rx="70" fill="#A8BFA5"/><rect x="250" y="400" width="650" height="110" rx="52" fill="#C6D7BF"/>${lie(480, 486, 1.900, 'milk', { eyes: 'closed', mouth: 'none', gray: true })}<path d="M560 340q170-50 300 60v92H590q-60-70-30-152Z" fill="#E9CBA5"/><path d="M600 338q-40 80 16 154M690 332q-26 80 10 160M780 350q-14 70 0 142" fill="none" stroke="#F5EDE1" stroke-width="9"/>`],
  'health-nutrition': [1100, 618, () => `<rect width="1100" height="618" fill="#E3ECDF"/><rect x="0" y="86" width="1100" height="18" fill="#D9B589"/>${[[90, '#F7F3EA'], [190, '#A8BFA5'], [880, '#E9CBA5'], [980, '#F7F3EA']].map(([x, c]) => `<rect x="${x}" y="14" width="66" height="74" rx="12" fill="${c}"/><rect x="${x + 8}" y="4" width="50" height="16" rx="6" fill="#C99B6B"/>`).join('')}${sit(330, 700, 2.350, 'apricot')}<rect y="452" width="1100" height="166" fill="#EBD9BE"/><rect y="452" width="1100" height="16" fill="#F7EDDC"/><ellipse cx="690" cy="556" rx="180" ry="18" fill="#24372c" opacity=".1"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${570 + (i % 13) * 20}" cy="${402 - Math.sin(((i % 13) / 12) * Math.PI) * 34 + (i > 12 ? 20 : 0)}" r="15" fill="${i % 3 ? '#A47F62' : '#8C6A50'}"/>`).join('')}<path d="M530 412h320l-34 136q-126 18-252 0Z" fill="#FFFDF8"/><path d="M530 412h320l-5 22H535Z" fill="#F0E8D8"/><path d="M665 470c-12-9-27 2-22 18 4 13 9 30 16 30 6 0 6-16 11-16s5 16 11 16c7 0 12-17 16-30 5-16-10-27-22-18-4 3-6 3-10 0Z" fill="#A8BFA5"/><path d="M912 470h92l-10 78h-72Z" fill="#7D9B83"/><rect x="996" y="482" width="70" height="15" rx="7" fill="#5B7B65"/><path d="M922 492h24M924 510h16M926 528h24" stroke="#E9F0E6" stroke-width="4"/>`],
  'health-prevention': [1100, 618, () => `<rect width="1100" height="618" fill="#EEF2E9"/><rect x="730" y="70" width="280" height="250" rx="22" fill="#fff"/><rect x="820" y="54" width="100" height="32" rx="12" fill="#C99B6B"/>${[132, 184, 236].map((y, i) => `<circle cx="780" cy="${y}" r="15" fill="#E9F0E6"/><path d="M773 ${y}l5 6 10-11" fill="none" stroke="#365C48" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><rect x="812" y="${y - 6}" width="${[150, 120, 140][i]}" height="12" rx="6" fill="#DDE7D8"/>`).join('')}${window_(80, 60, 190, 340)}<rect y="500" width="1100" height="118" fill="#A8BFA5"/><rect x="150" y="478" width="800" height="34" rx="14" fill="#F7F3EA"/>${sit(500, 486, 1.750, 'oat')}<g fill="none" stroke="#365C48" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M676 356q-8 62 34 66 42-4 34-66"/><path d="M676 356l10-12M744 356l-10-12" stroke="#5B7B65"/><path d="M710 422v22q0 26 34 26h28"/></g><circle cx="790" cy="462" r="19" fill="#E9CBA5" stroke="#365C48" stroke-width="7"/>${pot(1010, 486, 1.100)}`],
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const page = await browser.newPage()
for (const [name, [w, h, draw]] of Object.entries(scenes)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${draw()}</svg>`
  const data = await page.evaluate(async ([source, width, height]) => {
    const image = new Image(); image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`; await image.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width, height })
    canvas.getContext('2d').drawImage(image, 0, 0, width, height)
    return canvas.toDataURL('image/webp', 0.9)
  }, [svg, w, h])
  writeFileSync(`public/images/${name}.webp`, Buffer.from(data.split(',')[1], 'base64'))
}
await browser.close()
