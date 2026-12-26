/**
 * 오래된 Android WebView(Chrome 99~110)에서도 같은 화면이 나오게 하는 PostCSS 플러그인.
 * 최신 문법은 그대로 두고, 지원하지 않는 브라우저만 쓰는 값을 덧붙인다. 최신 기기의 화면은 달라지지 않는다.
 *  - translate·rotate·scale 속성(104+) → transform
 *  - dvh 단위(108+) → vh
 *  - color-mix 투명색(111+) → 미리 계산한 rgba
 * 앱이 지원하는 WebView는 모두 woff2를 읽으므로 글꼴의 woff 사본은 뺀다.
 */
module.exports = () => ({
  postcssPlugin: 'pawsmile-legacy',
  OnceExit(root, { AtRule, Declaration }) {
    const vars = new Map()
    root.walkDecls(/^--/, (decl) => { if (/^#[0-9a-f]{6}$/i.test(decl.value.trim())) vars.set(decl.prop, decl.value.trim()) })
    root.walkDecls(/^--/, (decl) => { const m = /^var\((--[\w-]+)\)$/.exec(decl.value.trim()); if (m && vars.has(m[1])) vars.set(decl.prop, vars.get(m[1])) })
    const rgba = (value) => {
      const m = /^color-mix\(in oklab,\s*(?:var\((--[\w-]+)\)|(#[0-9a-f]{6}))\s+([\d.]+)%,\s*transparent\)$/i.exec(value.trim())
      const hex = m && (m[2] ?? vars.get(m[1]))
      return hex ? `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${Number(m[3]) / 100})` : null
    }
    const fallback = (rule, test, prop, value) => {
      const at = new AtRule({ name: 'supports', params: test })
      at.append(new Declaration({ prop, value }))
      rule.append(at)
    }
    root.walkAtRules('supports', (at) => {
      if (!at.params.includes('color-mix')) return
      at.walkDecls((decl) => {
        const value = rgba(decl.value)
        if (!value) return
        // Tailwind은 @supports를 규칙 안에 넣기도 하고, 같은 선택자의 규칙 뒤에 따로 두기도 한다.
        const same = (nodes) => nodes?.find((node) => node.type === 'decl' && node.prop === decl.prop)
        let plain = decl.parent === at ? same(at.parent.nodes) : undefined
        for (let node = at.prev(); !plain && decl.parent !== at && node; node = node.prev()) if (node.selector === decl.parent.selector) plain = same(node.nodes)
        if (plain) plain.value = value
      })
    })
    root.walkDecls('src', (decl) => { decl.value = decl.value.replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, '') })
    const jobs = []
    root.walkDecls((decl) => {
      const rule = decl.parent
      if (rule.type !== 'rule' || (rule.parent?.type === 'atrule' && /keyframes/.test(rule.parent.name))) return
      if (decl.prop === 'translate') jobs.push([rule, 'not (translate: 1px)', 'transform', 'translate(var(--tw-translate-x, 0px), var(--tw-translate-y, 0px))'])
      else if (decl.prop === 'rotate' && !decl.value.includes('var(')) jobs.push([rule, 'not (rotate: 1deg)', 'transform', `rotate(${decl.value})`])
      else if (decl.prop === 'scale') jobs.push([rule, 'not (scale: 1)', 'transform', 'scale(var(--tw-scale-x, 1), var(--tw-scale-y, 1))'])
      else if (/\ddvh/.test(decl.value)) jobs.push([rule, 'not (height: 1dvh)', decl.prop, decl.value.replace(/dvh/g, 'vh')])
    })
    for (const job of jobs) fallback(...job)
  },
})
module.exports.postcss = true
