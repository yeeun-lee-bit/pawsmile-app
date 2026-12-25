import { join } from 'node:path'

/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    // 축약은 Next.js가 마지막에 한다. 여기서 먼저 줄이면 아래 플러그인이 색 값을 읽지 못한다.
    '@tailwindcss/postcss': { optimize: false },
    // 빌드 도구가 실행 위치를 바꾸므로 절대 경로로 지정한다.
    [join(process.cwd(), 'scripts/postcss-legacy.cjs')]: {},
  },
}

export default config
