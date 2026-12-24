import { addDays, dateKey, daysBetweenKeys, parseKey, todayKey } from './dates'
import type { AppState, BrushLog, Observation, OralPhoto, Pet, Treatment } from './types'
import { tr } from '@/lib/i18n'

export function getActivePet(state: AppState): Pet | null {
  return state.pets.find((p) => p.id === state.activePetId) ?? state.pets[0] ?? null
}

export function petLogs(state: AppState, petId: string | undefined): BrushLog[] {
  if (!petId) return []
  return state.brushing
    .filter((l) => l.petId === petId)
    .sort((a, b) => (a.date === b.date ? b.completedAt.localeCompare(a.completedAt) : b.date.localeCompare(a.date)))
}

export function brushedOn(state: AppState, petId: string | undefined, key: string): BrushLog | undefined {
  if (!petId) return undefined
  return state.brushing.find((l) => l.petId === petId && l.date === key)
}

export function petPhotos(state: AppState, petId: string | undefined): OralPhoto[] {
  if (!petId) return []
  return state.photos
    .filter((p) => p.petId === petId)
    .sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)))
}

export function petObservations(state: AppState, petId: string | undefined): Observation[] {
  if (!petId) return []
  return state.observations
    .filter((o) => o.petId === petId)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function petTreatments(state: AppState, petId: string | undefined): Treatment[] {
  if (!petId) return []
  return state.treatments
    .filter((t) => t.petId === petId)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function nextSchedule(state: AppState, petId: string | undefined, todayK = todayKey()): Treatment | undefined {
  return petTreatments(state, petId)
    .filter((t) => t.nextDate && t.nextDate >= todayK)
    .sort((a, b) => (a.nextDate as string).localeCompare(b.nextDate as string))[0]
}

/** Consecutive days with a brushing log, current run counted through today (or yesterday if today is still open). */
export function currentStreak(state: AppState, petId: string | undefined, todayK = todayKey()): number {
  if (!petId) return 0
  const done = new Set(state.brushing.filter((l) => l.petId === petId).map((l) => l.date))
  let cursor = parseKey(todayK)
  if (!done.has(dateKey(cursor))) cursor = addDays(cursor, -1)
  let streak = 0
  while (done.has(dateKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function bestStreak(state: AppState, petId: string | undefined): number {
  if (!petId) return 0
  const days = Array.from(new Set(state.brushing.filter((l) => l.petId === petId).map((l) => l.date))).sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const day of days) {
    run = prev && daysBetweenKeys(prev, day) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = day
  }
  return best
}

export interface HabitDay {
  key: string
  done: boolean
  isToday: boolean
  isFuture: boolean
}

export function habitRange(state: AppState, petId: string | undefined, days: number, todayK = todayKey()): HabitDay[] {
  const done = new Set(state.brushing.filter((l) => l.petId === petId).map((l) => l.date))
  const today = parseKey(todayK)
  const out: HabitDay[] = []
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = addDays(today, -i)
    const key = dateKey(d)
    out.push({ key, done: done.has(key), isToday: key === todayK, isFuture: key > todayK })
  }
  return out
}

export function completionRate(
  state: AppState,
  petId: string | undefined,
  days: number,
  todayK = todayKey(),
): { done: number; total: number; pct: number } {
  const range = habitRange(state, petId, days, todayK)
  const done = range.filter((d) => d.done).length
  return { done, total: days, pct: Math.round((done / days) * 100) }
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

export interface MonthSummary {
  key: string
  brushedDays: number
  totalDays: number
  pct: number
  totalSec: number
  avgSec: number
  photos: number
  observations: number
  treatments: number
  highSeverity: number
  weekdayCounts: number[]
  topWeekday: number | null
  scoreStart: number | null
  scoreEnd: number | null
}

export function monthSummary(
  state: AppState,
  petId: string | undefined,
  year: number,
  monthIndex: number,
  todayK = todayKey(),
): MonthSummary {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`
  const today = parseKey(todayK)
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === monthIndex
  const totalDays = isCurrentMonth ? today.getDate() : daysInMonth(year, monthIndex)

  const logs = state.brushing.filter((l) => l.petId === petId && l.date.startsWith(prefix) && l.date <= todayK)
  const daySet = new Set(logs.map((l) => l.date))
  const totalSec = logs.reduce((sum, l) => sum + l.durationSec, 0)
  const weekdayCounts = [0, 0, 0, 0, 0, 0, 0]
  for (const log of logs) weekdayCounts[parseKey(log.date).getDay()] += 1
  let topWeekday: number | null = null
  weekdayCounts.forEach((count, i) => {
    if (count > 0 && (topWeekday === null || count > weekdayCounts[topWeekday])) topWeekday = i
  })

  const photos = state.photos
    .filter((p) => p.petId === petId && p.date.startsWith(prefix) && p.date <= todayK)
    .sort((a, b) => a.date.localeCompare(b.date))
  const scored = photos.filter((p) => typeof p.score === 'number')
  const observations = state.observations.filter(
    (o) => o.petId === petId && o.date.startsWith(prefix) && o.date <= todayK,
  )
  const treatments = state.treatments.filter(
    (t) => t.petId === petId && t.date.startsWith(prefix) && t.date <= todayK,
  )

  return {
    key: prefix,
    brushedDays: daySet.size,
    totalDays,
    pct: totalDays === 0 ? 0 : Math.round((daySet.size / totalDays) * 100),
    totalSec,
    avgSec: logs.length ? Math.round(totalSec / logs.length) : 0,
    photos: photos.length,
    observations: observations.length,
    treatments: treatments.length,
    highSeverity: observations.filter((o) => o.severity === 'high').length,
    weekdayCounts,
    topWeekday,
    scoreStart: scored.length ? (scored[0].score as number) : null,
    scoreEnd: scored.length ? (scored[scored.length - 1].score as number) : null,
  }
}

export function trainingDoneIds(state: AppState, petId: string | undefined): Set<number> {
  if (!petId) return new Set()
  return new Set(state.training.filter((t) => t.petId === petId).map((t) => t.stepId))
}

export function photoStreakCaption(scoreStart: number | null, scoreEnd: number | null): string | null {
  if (scoreStart === null || scoreEnd === null) return null
  const delta = scoreEnd - scoreStart
  if (delta > 0) return tr("구강 상태 점수가 {0}점 좋아졌어요", [delta])
  if (delta < 0) return tr("구강 상태 점수가 {0}점 낮아졌어요", [Math.abs(delta)])
  return tr("구강 상태 점수가 유지되고 있어요")
}
