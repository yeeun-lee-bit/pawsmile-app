export const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'] as const

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = fromDateKey(value)
  return !Number.isNaN(date.getTime()) && toDateKey(date) === value
}

export function isValidTimeKey(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function todayKey(): string {
  return toDateKey(new Date())
}

export function nowTimeKey(): string {
  const now = new Date()
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`
}

export function addDays(key: string, amount: number): string {
  const date = fromDateKey(key)
  date.setDate(date.getDate() + amount)
  return toDateKey(date)
}

export function daysBetween(fromKey: string, toKey: string): number {
  const from = fromDateKey(fromKey)
  const to = fromDateKey(toKey)
  return Math.round((to.getTime() - from.getTime()) / 86_400_000)
}

export function startOfWeek(key: string): string {
  const date = fromDateKey(key)
  date.setDate(date.getDate() - date.getDay())
  return toDateKey(date)
}

export function endOfWeek(key: string): string {
  return addDays(startOfWeek(key), 6)
}

export function weekDates(anchorKey: string): string[] {
  const start = startOfWeek(anchorKey)
  return Array.from({ length: 7 }, (_, index) => addDays(start, index))
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

export interface MonthGridCell {
  key: string
  day: number
  inMonth: boolean
}

export function monthGrid(year: number, monthIndex: number): MonthGridCell[] {
  const firstWeekday = new Date(year, monthIndex, 1).getDay()
  const total = daysInMonth(year, monthIndex)
  const cellCount = Math.ceil((firstWeekday + total) / 7) * 7
  const cells: MonthGridCell[] = []
  for (let index = 0; index < cellCount; index += 1) {
    const date = new Date(year, monthIndex, 1 - firstWeekday + index)
    cells.push({
      key: toDateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === monthIndex,
    })
  }
  return cells
}

export function formatMonthDay(key: string): string {
  const date = fromDateKey(key)
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function formatDateWithWeekday(key: string): string {
  const date = fromDateKey(key)
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEKDAYS_KO[date.getDay()]}요일`
}

export function formatFullDate(key: string): string {
  const date = fromDateKey(key)
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function formatDotDate(key: string): string {
  const date = fromDateKey(key)
  return `${date.getMonth() + 1}.${date.getDate()}`
}

export function formatMonthTitle(year: number, monthIndex: number): string {
  return `${year}년 ${monthIndex + 1}월`
}

export function weekdayKo(key: string): string {
  return WEEKDAYS_KO[fromDateKey(key).getDay()]
}

export function relativeDayLabel(key: string, today = todayKey()): string {
  if (key === today) return '오늘'
  if (key === addDays(today, -1)) return '어제'
  if (key === addDays(today, 1)) return '내일'
  return formatDateWithWeekday(key)
}

export function formatTimeLabel(time: string): string {
  const [hourText, minute] = time.split(':')
  const hour = Number(hourText)
  const period = hour < 12 ? '오전' : '오후'
  const displayHour = hour % 12 === 0 ? 12 : hour % 12
  return `${period} ${displayHour}:${minute}`
}

export function datetimeFrom(dateKey: string, time: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hour, minute, 0, 0)
}

export function ageLabel(birthDate: string | null | undefined, now = new Date()): string | null {
  if (!birthDate || !isValidDateKey(birthDate)) return null
  const birth = fromDateKey(birthDate)
  if (birth.getTime() > now.getTime()) return null
  let years = now.getFullYear() - birth.getFullYear()
  let months = now.getMonth() - birth.getMonth()
  if (now.getDate() < birth.getDate()) months -= 1
  if (months < 0) {
    years -= 1
    months += 12
  }
  if (years <= 0 && months <= 0) {
    const days = Math.max(1, Math.floor((now.getTime() - birth.getTime()) / 86_400_000))
    return days < 31 ? `태어난 지 ${days}일` : '한 달 미만'
  }
  if (years > 0 && months > 0) return `${years}살 ${months}개월`
  if (years > 0) return `${years}살`
  return `${months}개월`
}

export function monthsSince(birthDate: string | null | undefined, now = new Date()): number | null {
  if (!birthDate || !isValidDateKey(birthDate)) return null
  const birth = fromDateKey(birthDate)
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  if (now.getDate() < birth.getDate()) months -= 1
  return Math.max(0, months)
}

export function minutesBetween(startIso: string, endIso: string): number {
  return Math.max(0, Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60_000))
}
