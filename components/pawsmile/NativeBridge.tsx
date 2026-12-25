'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { todayKey } from '@/lib/pawsmile/date'
import { BACK_EVENT, clearNativeTempFiles, isNativeApp } from '@/lib/pawsmile/native'
import { syncBrushReminders } from '@/lib/pawsmile/reminders'
import { isBrushedOn } from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import { usePath } from '@/lib/pawsmile/usePath'

/** 앱에서만 필요한 뒤로 가기·알림·임시 파일 정리를 한곳에서 처리한다. */
export function NativeBridge() {
  const pathname = usePath()
  const router = useRouter()
  const { savedData: data, hydrated } = usePawsmile()

  useEffect(() => {
    if (isNativeApp()) void clearNativeTempFiles()
  }, [])

  // 뒤로 가기: 열린 시트 → 이전 화면 → (홈에서는) 앱 내려놓기
  useEffect(() => {
    if (!isNativeApp()) return
    return subscribe(async () => {
      const { App } = await import('@capacitor/app')
      return App.addListener('backButton', ({ canGoBack }) => {
        if (!window.dispatchEvent(new CustomEvent(BACK_EVENT, { cancelable: true }))) return
        if (pathname === '/') void App.minimizeApp()
        else if (canGoBack) router.back()
        else router.replace('/')
      })
    })
  }, [pathname, router])

  useEffect(() => {
    if (!isNativeApp()) return
    return subscribe(async () => {
      const { LocalNotifications } = await import('@capacitor/local-notifications')
      return LocalNotifications.addListener('localNotificationActionPerformed', () => router.push('/brush'))
    })
  }, [router])

  // 모든 아이의 오늘 양치가 기록되면 오늘 알림은 건너뛴다.
  const petIds = data.pets.length > 0 ? data.pets.map((pet) => pet.id) : [null]
  const skipToday = petIds.every((id) => isBrushedOn(data, id, todayKey()))
  const { notificationsEnabled: enabled, brushTime: time } = data.settings

  useEffect(() => {
    if (!hydrated || !isNativeApp()) return
    const sync = () => {
      if (!document.hidden) void syncBrushReminders({ enabled, time, skipToday })
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [hydrated, enabled, time, skipToday])

  return null
}

function subscribe(add: () => Promise<{ remove: () => Promise<void> }>): () => void {
  let disposed = false
  let remove: (() => void) | null = null
  void add()
    .then((handle) => {
      if (disposed) void handle.remove()
      else remove = () => void handle.remove()
    })
    .catch(() => undefined)
  return () => {
    disposed = true
    remove?.()
  }
}
