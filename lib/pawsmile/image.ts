interface CompressOptions {
  maxSize?: number
  quality?: number
}

function loadWithImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('이미지를 불러오지 못했어요.'))
    }
    image.src = url
  })
}

async function decodeImage(file: File): Promise<{
  source: CanvasImageSource
  width: number
  height: number
  cleanup: () => void
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      }
    } catch {
      // Some browsers can preview HEIC or other formats only through an image element.
    }
  }
  const image = await loadWithImageElement(file)
  return {
    source: image,
    width: image.naturalWidth,
    height: image.naturalHeight,
    cleanup: () => undefined,
  }
}

export async function compressImageFile(file: File, options: CompressOptions = {}): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('이미지 파일을 선택해 주세요.')
  const { maxSize = 1100, quality = 0.8 } = options
  const decoded = await decodeImage(file)
  try {
    if (!decoded.width || !decoded.height) throw new Error('이미지 크기를 읽지 못했어요.')
    const scale = Math.min(1, maxSize / Math.max(decoded.width, decoded.height))
    const width = Math.max(1, Math.round(decoded.width * scale))
    const height = Math.max(1, Math.round(decoded.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('이미지를 처리하지 못했어요.')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.imageSmoothingQuality = 'high'
    context.drawImage(decoded.source, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', quality)
  } finally {
    decoded.cleanup()
  }
}
