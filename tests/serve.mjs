// Capacitor의 WebViewLocalServer와 같은 규칙으로 out/을 제공한다.
// 확장자가 없는 주소는 모두 /index.html로 돌아간다(앱에서 하위 화면을 직접 열 수 없다는 뜻).
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' }

export function serve(root) {
  const missing = []
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const last = path.split('/').filter(Boolean).pop() ?? ''
    const file = !last.includes('.') ? 'index.html' : normalize(path)
    try {
      const body = await readFile(join(root, file))
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
      res.end(body)
    } catch {
      missing.push(path)
      res.writeHead(404).end()
    }
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, missing, url: `http://localhost:${server.address().port}` })))
}
