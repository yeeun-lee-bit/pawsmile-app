import { addDays, fromDateKey, todayKey } from './date'
import { isNativeApp } from './native'

const FIRST_ID = 1000
const DAYS = 30
const CHANNEL = 'brush-reminder'

// 플러그인 객체를 async 함수에서 그대로 반환하면 then() 호출로 오인되어 멈추므로 모듈째 넘긴다.
const load = () => import('@capacitor/local-notifications')

export async function reminderPermitted(): Promise<boolean> {
  if (!isNativeApp()) return false
  try {
    const { LocalNotifications } = await load()
    return (await LocalNotifications.checkPermissions()).display === 'granted'
  } catch {
    return false
  }
}

export async function requestReminderPermission(): Promise<boolean> {
  if (!isNativeApp()) return false
  try {
    const { LocalNotifications } = await load()
    return (await LocalNotifications.requestPermissions()).display === 'granted'
  } catch {
    return false
  }
}

let queue: Promise<void> = Promise.resolve()

/**
 * 앞으로 30일의 알림을 하루 하나씩 예약하고, 앱을 열 때마다 다시 채운다.
 * 매일 반복 알림과 달리 오늘 양치를 이미 기록했다면 오늘 알림을 건너뛸 수 있다.
 */
export function syncBrushReminders(options: {
  enabled: boolean
  time: string
  skipToday: boolean
}): Promise<void> {
  if (!isNativeApp()) return Promise.resolve()
  queue = queue.then(() => run(options)).catch(() => undefined)
  return queue
}

async function run({ enabled, time, skipToday }: { enabled: boolean; time: string; skipToday: boolean }) {
  const { LocalNotifications: notifications } = await load()
  await notifications.cancel({
    notifications: Array.from({ length: DAYS }, (_, index) => ({ id: FIRST_ID + index })),
  })
  if (!enabled || !(await reminderPermitted())) return

  await notifications.createChannel({
    id: CHANNEL,
    name: '양치 알림',
    description: '설정한 양치 시간을 알려드려요.',
    importance: 3,
  })
  const [hour, minute] = time.split(':').map(Number)
  const today = todayKey()
  const upcoming = Array.from({ length: DAYS }, (_, index) => {
    const at = fromDateKey(addDays(today, index))
    at.setHours(hour, minute, 0, 0)
    return { index, at }
  }).filter(({ index, at }) => at.getTime() > Date.now() && !(index === 0 && skipToday))

  await notifications.schedule({
    notifications: upcoming.map(({ index, at }) => ({
      id: FIRST_ID + index,
      channelId: CHANNEL,
      title: '양치할 시간이에요',
      body: '우리 아이와 2분, 천천히 시작해 볼까요?',
      schedule: { at, allowWhileIdle: true },
      // 정확한 알람 권한을 요구하지 않는다. 절전 상태에서는 몇 분 늦게 울릴 수 있다.
      isExactNotification: false,
    })),
  })
}
