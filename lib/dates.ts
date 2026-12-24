import type { PetStage } from './types'

export const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'] as const

const pad = (n: number) => String(n).padStart(2, '0')

/** Local-time YYYY-MM-DD key. */
export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function addDays(d: Date, n: number): Date {
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  next.setDate(next.getDate() + n)
  return next
}

export function addMonths(d: Date, n: number): Date {
  const next = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
  next.setDate(Math.min(d.getDate(), lastDay))
  return next
}

export function todayKey(now = new Date()): string {
  return dateKey(now)
}

export function daysAgoKey(n: number, now = new Date()): string {
  return dateKey(addDays(now, -n))
}

export function daysBetweenKeys(a: string, b: string): number {
  const ms = parseKey(b).getTime() - parseKey(a).getTime()
  return Math.round(ms / 86_400_000)
}

export function daysUntil(key: string, now = new Date()): number {
  return daysBetweenKeys(todayKey(now), key)
}

/** "12월 25일 (목)" */
export function dayLabel(key: string): string {
  const d = parseKey(key)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS_KO[d.getDay()]})`
}

/** "2026년 12월 25일 목요일" */
export function fullDateLabel(d: Date): string {
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS_KO[d.getDay()]}요일`
}

/** "12월 25일" */
export function monthDayLabel(d: Date | string): string {
  const date = typeof d === 'string' ? parseKey(d) : d
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function relativeDayLabel(key: string, now = new Date()): string {
  const diff = daysBetweenKeys(key, todayKey(now))
  if (diff === 0) return '오늘'
  if (diff === 1) return '어제'
  if (diff > 1) return `${diff}일 전`
  return `${Math.abs(diff)}일 후`
}

export function ddayLabel(key: string, now = new Date()): string {
  const diff = daysUntil(key, now)
  if (diff === 0) return '오늘'
  if (diff > 0) return `D-${diff}`
  return `D+${Math.abs(diff)}`
}

export function ageParts(birthKey: string, now = new Date()) {
  const birth = parseKey(birthKey)
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  if (now.getDate() < birth.getDate()) months -= 1
  months = Math.max(0, months)
  return { months, years: Math.floor(months / 12), rest: months % 12 }
}

export function ageLabel(birthKey: string, now = new Date()): string {
  const { months, years, rest } = ageParts(birthKey, now)
  if (years === 0) return months < 1 ? '생후 1개월 미만' : `생후 ${months}개월`
  return rest === 0 ? `${years}살` : `${years}살 ${rest}개월`
}

export function getStage(birthKey: string, now = new Date()): PetStage {
  const { months } = ageParts(birthKey, now)
  if (months < 12) return 'puppy'
  if (months < 84) return 'adult'
  return 'senior'
}

export function stageLabel(stage: PetStage): string {
  return stage === 'puppy' ? '성장기' : stage === 'adult' ? '성인기' : '노령기'
}

export function monthLabel(year: number, monthIndex: number): string {
  return `${year}년 ${monthIndex + 1}월`
}

export function formatDuration(sec: number): string {
  const total = Math.max(0, Math.round(sec))
  if (total < 60) return `${total}초`
  return `${Math.floor(total / 60)}분 ${pad(total % 60)}초`
}

export function formatClock(seconds: number): string {
  const clamped = Math.max(0, Math.round(seconds))
  return `${Math.floor(clamped / 60)}:${pad(clamped % 60)}`
}

export function formatTime(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
