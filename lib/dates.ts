import { getLocale, tr } from './i18n'
import type { PetStage } from './types'

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'] as const

const dateFormat = (options: Intl.DateTimeFormatOptions) => (d: Date) => {
  // 영어 화면은 기기의 지역 설정(en-US, en-GB 등)에 맞는 날짜 순서를 씁니다.
  const device = typeof navigator !== 'undefined' ? navigator.language : 'en-US'
  return new Intl.DateTimeFormat(device?.startsWith('en') ? device : 'en', options).format(d)
}
const enDay = dateFormat({ weekday: 'short', month: 'short', day: 'numeric' })
const enFull = dateFormat({ weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
const enMonthDay = dateFormat({ month: 'short', day: 'numeric' })
const enMonth = dateFormat({ year: 'numeric', month: 'long' })

/** 0(일요일)~6 요일의 짧은 이름 */
export function weekdayName(index: number): string {
  if (getLocale() === 'ko') return WEEKDAYS_KO[index]
  return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(new Date(2023, 0, 1 + index))
}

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
  if (getLocale() === 'en') return enDay(d)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS_KO[d.getDay()]})`
}

/** "2026년 12월 25일 목요일" */
export function fullDateLabel(d: Date): string {
  if (getLocale() === 'en') return enFull(d)
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS_KO[d.getDay()]}요일`
}

/** "12월 25일" */
export function monthDayLabel(d: Date | string): string {
  const date = typeof d === 'string' ? parseKey(d) : d
  if (getLocale() === 'en') return enMonthDay(date)
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function relativeDayLabel(key: string, now = new Date()): string {
  const diff = daysBetweenKeys(key, todayKey(now))
  if (diff === 0) return tr('오늘')
  if (diff === 1) return tr('어제')
  if (diff > 1) return tr('{0}일 전', [diff])
  return tr('{0}일 후', [Math.abs(diff)])
}

export function ddayLabel(key: string, now = new Date()): string {
  const diff = daysUntil(key, now)
  if (diff === 0) return tr('오늘')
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
  if (years === 0) return months < 1 ? tr('생후 1개월 미만') : tr('생후 {0}개월', [months])
  return rest === 0 ? tr('{0}살', [years]) : tr('{0}살 {1}개월', [years, rest])
}

export function getStage(birthKey: string, now = new Date()): PetStage {
  const { months } = ageParts(birthKey, now)
  if (months < 12) return 'puppy'
  if (months < 84) return 'adult'
  return 'senior'
}

export function stageLabel(stage: PetStage): string {
  return stage === 'puppy' ? tr('성장기') : stage === 'adult' ? tr('성인기') : tr('노령기')
}

export function monthLabel(year: number, monthIndex: number): string {
  if (getLocale() === 'en') return enMonth(new Date(year, monthIndex, 1))
  return `${year}년 ${monthIndex + 1}월`
}

export function formatDuration(sec: number): string {
  const total = Math.max(0, Math.round(sec))
  if (total < 60) return tr('{0}초', [total])
  return tr('{0}분 {1}초', [Math.floor(total / 60), pad(total % 60)])
}

export function formatClock(seconds: number): string {
  const clamped = Math.max(0, Math.round(seconds))
  return `${Math.floor(clamped / 60)}:${pad(clamped % 60)}`
}

export function formatTime(iso: string): string {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
