/**
 * 촬영 품질 확인. AI 모델이 아니라 밝기 평균과 윤곽선 선명도(라플라시안 분산)를 기기 안에서 계산한다.
 * 치아나 잇몸의 상태는 판단하지 않는다.
 */
export type PhotoIssue = 'dark' | 'bright' | 'blurry'

export const PHOTO_ISSUE_TEXT: Record<PhotoIssue, string> = {
  dark: '사진이 어두워 보여요. 밝은 곳에서 다시 찍으면 비교하기 좋아요.',
  bright: '빛이 너무 강해 보여요. 빛을 등지고 다시 찍어 보세요.',
  blurry: '사진이 흔들렸거나 초점이 맞지 않아 보여요.',
}

export function measurePixels(rgba: Uint8ClampedArray, width: number, height: number): { brightness: number; sharpness: number } {
  const gray = new Float32Array(width * height)
  let sum = 0
  for (let i = 0; i < gray.length; i += 1) {
    gray[i] = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]
    sum += gray[i]
  }
  let total = 0
  let squared = 0
  let count = 0
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x
      const edge = gray[i - 1] + gray[i + 1] + gray[i - width] + gray[i + width] - 4 * gray[i]
      total += edge
      squared += edge * edge
      count += 1
    }
  }
  const mean = total / count
  return { brightness: sum / gray.length, sharpness: squared / count - mean * mean }
}

export function judgeQuality({ brightness, sharpness }: { brightness: number; sharpness: number }): PhotoIssue[] {
  if (brightness < 55) return ['dark']
  if (brightness > 225) return ['bright']
  return sharpness < 18 ? ['blurry'] : []
}

export async function checkPhotoQuality(dataUrl: string): Promise<PhotoIssue[]> {
  try {
    const image = new Image()
    image.src = dataUrl
    await image.decode()
    // 촬영 크기와 무관하게 같은 기준으로 비교하도록 긴 변을 320px로 맞춘다.
    const scale = 320 / Math.max(image.naturalWidth, image.naturalHeight)
    const width = Math.max(3, Math.round(image.naturalWidth * scale))
    const height = Math.max(3, Math.round(image.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return []
    context.drawImage(image, 0, 0, width, height)
    return judgeQuality(measurePixels(context.getImageData(0, 0, width, height).data, width, height))
  } catch {
    return []
  }
}
