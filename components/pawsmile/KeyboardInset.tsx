'use client'

import { useEffect } from 'react'

const isField = (el: Element | null): el is HTMLElement =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLInputElement && !/^(checkbox|radio|button|file|range|submit)$/.test(el.type))

/**
 * 키보드가 화면 위에 겹쳐 뜨는 기기에서 가려진 높이를 --keyboard로 알려 준다.
 * 화면 자체가 줄어드는 기기에서는 0이다. 키보드가 뜨면 입력칸이 보이도록 옮긴다.
 */
export function KeyboardInset() {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    let height = viewport.height
    const update = () => {
      const hidden = viewport.scale > 1.05 ? 0 : Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
      document.documentElement.style.setProperty('--keyboard', `${hidden > 60 ? hidden : 0}px`)
      const shrank = viewport.height < height - 60
      height = viewport.height
      if (shrank && isField(document.activeElement)) {
        const field = document.activeElement
        requestAnimationFrame(() => field.scrollIntoView({ block: 'center' }))
      }
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])
  return null
}
