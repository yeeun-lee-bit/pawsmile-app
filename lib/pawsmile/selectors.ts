import { addDays, toDateKey, todayKey } from './date'
import type {
  AppData,
  BrushSession,
  HealthRecord,
  Pet,
  SmilePhoto,
} from './types'

export const GUEST_KEY = 'guest'

export function getActivePet(data: AppData): Pet | null {
  return data.pets.find((pet) => pet.id === data.activePetId) ?? null
}

export function getActivePetId(data: AppData): string | null {
  return getActivePet(data)?.id ?? null
}

export function getActivePetKey(data: AppData): string {
  return getActivePetId(data) ?? GUEST_KEY
}

export function sessionsFor(data: AppData, petId: string | null): BrushSession[] {
  return data.brushSessions.filter((session) => session.petId === petId)
}

export function recordsFor(data: AppData, petId: string | null): HealthRecord[] {
  return data.records.filter((record) => record.petId === petId)
}

export function smilesFor(data: AppData, petId: string | null): SmilePhoto[] {
  return data.smilePhotos.filter((photo) => photo.petId === petId)
}

export function getBrushedDates(data: AppData, petId: string | null): Set<string> {
  return new Set(sessionsFor(data, petId).map((session) => session.date))
}

export function isBrushedOn(data: AppData, petId: string | null, date: string): boolean {
  return data.brushSessions.some((session) => session.petId === petId && session.date === date)
}

export function getStreak(dates: Set<string>, today = todayKey()): number {
  let cursor = dates.has(today) ? today : addDays(today, -1)
  if (!dates.has(cursor)) return 0
  let count = 0
  while (dates.has(cursor)) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

export function getBestStreak(dates: Iterable<string>): number {
  const sorted = Array.from(new Set(dates)).sort()
  let best = 0
  let run = 0
  let previous: string | null = null
  for (const date of sorted) {
    if (previous && addDays(previous, 1) === date) {
      run += 1
    } else {
      run = 1
    }
    best = Math.max(best, run)
    previous = date
  }
  return best
}

export function trackingStartDate(data: AppData, petId: string | null): string {
  const pet = petId ? data.pets.find((item) => item.id === petId) : null
  const candidates: string[] = []
  for (const session of sessionsFor(data, petId)) candidates.push(session.date)
  for (const record of recordsFor(data, petId)) candidates.push(record.date)
  for (const photo of smilesFor(data, petId)) candidates.push(photo.date)
  if (pet) {
    const created = new Date(pet.createdAt)
    if (!Number.isNaN(created.getTime())) candidates.push(toDateKey(created))
  }
  if (candidates.length === 0) return todayKey()
  candidates.sort()
  return candidates[0]
}

export interface BrushingRate {
  done: number
  total: number
  rate: number
  start: string
  end: string
}

export function getBrushingRate(
  data: AppData,
  petId: string | null,
  periodDays: number,
  today = todayKey(),
): BrushingRate {
  const dates = getBrushedDates(data, petId)
  const periodStart = addDays(today, -(periodDays - 1))
  const trackingStart = trackingStartDate(data, petId)
  const start = trackingStart > periodStart ? trackingStart : periodStart
  const end = today
  let total = 0
  let done = 0
  let cursor = start > end ? end : start
  while (cursor <= end) {
    total += 1
    if (dates.has(cursor)) done += 1
    cursor = addDays(cursor, 1)
  }
  return {
    done,
    total: Math.max(1, total),
    rate: Math.round((done / Math.max(1, total)) * 100),
    start: start > end ? end : start,
    end,
  }
}

export interface BadgeDef {
  id: string
  threshold: number
  name: string
  caption: string
  description: string
}

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'first',
    threshold: 1,
    name: '첫 미소',
    caption: '첫 양치 완료',
    description: '우리 아이와 함께 첫 양치를 마쳤어요.',
  },
  {
    id: 'week',
    threshold: 7,
    name: '7일 스마일',
    caption: '7일 연속 양치',
    description: '7일 연속으로 양치를 이어갔어요.',
  },
  {
    id: 'month',
    threshold: 30,
    name: '30일 스마일',
    caption: '30일 연속 양치',
    description: '한 달 동안 양치 습관을 지켜냈어요.',
  },
  {
    id: 'hundred',
    threshold: 100,
    name: '100일 스마일',
    caption: '100일 연속 양치',
    description: '100일 연속 양치라는 큰 습관을 만들었어요.',
  },
]

export interface BadgeState extends BadgeDef {
  earned: boolean
}

export function getBadges(bestStreak: number): BadgeState[] {
  return BADGE_DEFS.map((badge) => ({
    ...badge,
    earned: bestStreak >= badge.threshold,
  }))
}

/**
 * 다음 배지까지 더 필요한 연속 일수. 연속이 끊겼다면 최고 기록이 아니라 지금 이어 가는 날부터 센다.
 */
export function getNextBadge(bestStreak: number, currentStreak: number): { badge: BadgeDef; remaining: number } | null {
  const badge = BADGE_DEFS.find((item) => bestStreak < item.threshold)
  return badge ? { badge, remaining: badge.threshold - currentStreak } : null
}

export function getPetBestStreak(data: AppData, petId: string | null): number {
  return getBestStreak(getBrushedDates(data, petId))
}

export function getFamilyStats(data: AppData): {
  totalSessions: number
  totalDays: number
  bestStreak: number
  badges: BadgeState[]
} {
  const keys = new Set<string | null>([null, ...data.pets.map((pet) => pet.id)])
  let bestStreak = 0
  for (const key of keys) {
    bestStreak = Math.max(bestStreak, getPetBestStreak(data, key))
  }
  return {
    totalSessions: data.brushSessions.length,
    totalDays: new Set(data.brushSessions.map((session) => session.date)).size,
    bestStreak,
    badges: getBadges(bestStreak),
  }
}

export interface WeightPoint {
  id: string
  date: string
  time: string
  kg: number
}

export function getWeightSeries(data: AppData, petId: string | null): WeightPoint[] {
  return recordsFor(data, petId)
    .filter((record) => record.type === 'weight')
    .map((record) => ({
      id: record.id,
      date: record.date,
      time: record.time,
      kg: Number(record.value),
    }))
    .filter((point) => Number.isFinite(point.kg) && point.kg > 0 && point.kg <= 200)
    .sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)))
}

export function getLatestWeight(
  data: AppData,
  pet: Pet | null,
): { kg: number; date: string | null; source: 'record' | 'profile' } | null {
  const series = getWeightSeries(data, pet?.id ?? null)
  if (series.length > 0) {
    const latest = series[series.length - 1]
    return { kg: latest.kg, date: latest.date, source: 'record' }
  }
  if (pet?.weightKg) return { kg: pet.weightKg, date: null, source: 'profile' }
  return null
}

export function getCalendarMarkedDates(data: AppData, petId: string | null): Set<string> {
  const marked = new Set<string>()
  for (const session of sessionsFor(data, petId)) marked.add(session.date)
  for (const record of recordsFor(data, petId)) marked.add(record.date)
  for (const photo of smilesFor(data, petId)) marked.add(photo.date)
  return marked
}

export interface TimelineEntry {
  kind: 'brush' | 'record' | 'photo'
  id: string
  time: string
  date: string
  session?: BrushSession
  record?: HealthRecord
  photo?: SmilePhoto
}

export function getDayEntries(data: AppData, petId: string | null, date: string): TimelineEntry[] {
  const entries: TimelineEntry[] = []
  for (const session of sessionsFor(data, petId)) {
    if (session.date !== date) continue
    entries.push({ kind: 'brush', id: session.id, time: session.time, date, session })
  }
  for (const record of recordsFor(data, petId)) {
    if (record.date !== date) continue
    entries.push({ kind: 'record', id: record.id, time: record.time, date, record })
  }
  for (const photo of smilesFor(data, petId)) {
    if (photo.date !== date) continue
    entries.push({ kind: 'photo', id: photo.id, time: photo.time, date, photo })
  }
  return entries.sort((a, b) => {
    if (a.time === b.time) return a.kind.localeCompare(b.kind)
    return a.time.localeCompare(b.time)
  })
}

export function getLatestRecordsByType(
  data: AppData,
  petId: string | null,
  types: HealthRecord['type'][],
): Partial<Record<HealthRecord['type'], HealthRecord>> {
  const latest: Partial<Record<HealthRecord['type'], HealthRecord>> = {}
  const sorted = [...recordsFor(data, petId)].sort((a, b) => {
    if (a.date === b.date) return b.time.localeCompare(a.time)
    return b.date.localeCompare(a.date)
  })
  for (const record of sorted) {
    if (!types.includes(record.type)) continue
    if (!latest[record.type]) latest[record.type] = record
  }
  return latest
}

export function getSortedSmilePhotos(data: AppData, petId: string | null): SmilePhoto[] {
  return [...smilesFor(data, petId)].sort((a, b) => {
    const left = `${a.date} ${a.time} ${a.createdAt}`
    const right = `${b.date} ${b.time} ${b.createdAt}`
    return left.localeCompare(right)
  })
}

export function latestSmilePhotoFor(data: AppData, petId: string | null): SmilePhoto | null {
  const photos = getSortedSmilePhotos(data, petId)
  return photos[photos.length - 1] ?? null
}

export function getProgramStepsDone(data: AppData, petKey: string): string[] {
  return data.programProgress[petKey] ?? []
}
