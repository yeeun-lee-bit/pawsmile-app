/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.PAWSMILE_STATIC === '1' ? { output: 'export', trailingSlash: true } : {}),
  // 화면 문구가 배포 형태(앱/웹)에 맞게 바뀌도록 클라이언트에도 전달한다.
  env: { NEXT_PUBLIC_PAWSMILE_STATIC: process.env.PAWSMILE_STATIC === '1' ? '1' : '' },
  images: { unoptimized: true },
}
export default nextConfig
