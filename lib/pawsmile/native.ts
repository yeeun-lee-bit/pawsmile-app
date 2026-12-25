import { Capacitor, registerPlugin } from '@capacitor/core'

/** android/app의 RingerPlugin.java */
const Ringer = registerPlugin<{ isMuted(): Promise<{ muted: boolean }> }>('Ringer')

/** Android·iOS 앱(WebView) 안에서 실행 중인지 여부. 웹에서는 항상 false. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

/** 기기의 뒤로 가기 버튼이 눌렸을 때 열린 시트·타이머가 먼저 처리할 수 있게 보내는 이벤트 */
export const BACK_EVENT = 'pawsmile:back'

export type SaveResult = 'saved' | 'shared' | 'cancelled' | 'failed'

const EXPORT_DIR = 'PAWSMILE'
// 사진이 많은 백업도 한 번에 브리지를 통과하지 않도록 나눠 쓴다. (4의 배수여야 base64 조각이 유효)
const CHUNK = 1_000_000

function isCancel(error: unknown): boolean {
  return error instanceof Error && /cancel/i.test(error.message)
}

/**
 * WebView는 <a download>를 지원하지 않으므로 파일 앱에서 보이는 Documents/PAWSMILE에 저장한다.
 * 저장할 수 없는 기기(Android 10 이하 등)와 iOS에서는 공유 화면으로 넘긴다.
 */
export async function saveNativeFile(
  name: string,
  content: string,
  encoding: 'utf8' | 'base64',
): Promise<SaveResult> {
  const { Directory, Encoding, Filesystem } = await import('@capacitor/filesystem')
  const encodingOption = encoding === 'utf8' ? { encoding: Encoding.UTF8 } : {}

  const write = async (path: string, directory: typeof Directory.Documents | typeof Directory.Cache) => {
    let end = safeEnd(content, CHUNK, encoding)
    await Filesystem.writeFile({
      path,
      directory,
      data: content.slice(0, end),
      recursive: true,
      ...encodingOption,
    })
    while (end < content.length) {
      const next = safeEnd(content, end + CHUNK, encoding)
      await Filesystem.appendFile({ path, directory, data: content.slice(end, next), ...encodingOption })
      end = next
    }
  }

  // iOS의 Documents는 파일 앱에서 보이지 않으므로 '파일에 저장'을 고를 수 있는 공유 화면을 쓴다.
  if (Capacitor.getPlatform() === 'android') {
    try {
      await write(`${EXPORT_DIR}/${name}`, Directory.Documents)
      return 'saved'
    } catch {
      // 아래 공유 화면으로 대체
    }
  }

  try {
    const { Share } = await import('@capacitor/share')
    const path = `share/${name}`
    await write(path, Directory.Cache)
    const { uri } = await Filesystem.getUri({ path, directory: Directory.Cache })
    await Share.share({ title: name, files: [uri] })
    return 'shared'
  } catch (error) {
    return isCancel(error) ? 'cancelled' : 'failed'
  }
}

/** 이모지 같은 서로게이트 쌍이 조각 경계에서 잘리지 않게 한다. */
function safeEnd(content: string, end: number, encoding: 'utf8' | 'base64'): number {
  if (end >= content.length) return content.length
  if (encoding === 'base64') return end
  const code = content.charCodeAt(end - 1)
  return code >= 0xd800 && code <= 0xdbff ? end - 1 : end
}

export async function shareNativeText(title: string, text: string): Promise<SaveResult> {
  try {
    const { Share } = await import('@capacitor/share')
    await Share.share({ title, text })
    return 'shared'
  } catch (error) {
    return isCancel(error) ? 'cancelled' : 'failed'
  }
}

/**
 * Android WebView 촬영은 원본 사진을 앱 전용 폴더에 임시로 남긴다. 기록에는 압축본을 따로 저장하므로
 * 원본과 공유용 임시 파일은 앱을 시작할 때와 '기록 모두 지우기' 때 지운다.
 */
export async function clearNativeTempFiles(): Promise<void> {
  const { Directory, Filesystem } = await import('@capacitor/filesystem')
  await Promise.allSettled([
    ...(Capacitor.getPlatform() === 'android'
      ? [Filesystem.rmdir({ path: 'Pictures', directory: Directory.External, recursive: true })]
      : []),
    Filesystem.rmdir({ path: 'share', directory: Directory.Cache, recursive: true }),
  ])
}

/** WebView의 화면 꺼짐 방지 지원 여부에 의존하지 않고 앱 창에서 직접 화면을 켜 둔다. */
export async function setNativeKeepAwake(on: boolean): Promise<void> {
  try {
    const { KeepAwake } = await import('@capacitor-community/keep-awake')
    await (on ? KeepAwake.keepAwake() : KeepAwake.allowSleep())
  } catch {
    // 화면이 꺼져도 타이머는 시각 기준으로 계산되어 기록에는 영향이 없다.
  }
}

/**
 * Android WebView의 소리는 벨소리 무음 모드에서도 나므로 직접 확인한다. 확인할 수 없으면 소리를 내지 않는다.
 * iOS는 무음 스위치를 시스템이 따르고, 웹은 확인할 방법이 없어 false다.
 */
export async function isDeviceMuted(): Promise<boolean> {
  if (Capacitor.getPlatform() !== 'android') return false
  try {
    return (await Ringer.isMuted()).muted
  } catch {
    return true
  }
}
