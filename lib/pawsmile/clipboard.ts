export async function copyText(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to the selection-based fallback used in sandboxed browsers.
    }
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.top = '-9999px'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    area.setSelectionRange(0, area.value.length)
    const succeeded = document.execCommand('copy')
    area.remove()
    return succeeded
  } catch {
    return false
  }
}
