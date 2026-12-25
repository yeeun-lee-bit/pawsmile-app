import { HEALTH_ARTICLES, type HealthArticle } from './articles'
import { addDays, fromDateKey, pad2, todayKey } from './date'
import { getLatestRecordsByType, sessionsFor } from './selectors'
import type { AppData, Pet } from './types'

/** 기록에서 정해진 규칙으로 계산하는 안내. AI가 아니며 건강 상태를 판단하지 않는다. */

/** 최근 3주간 타이머로 마친 시각의 가운데 값. 설정 시간과 45분 이상 다를 때만 돌려준다. */
export function usualBrushTime(data: AppData, petId: string | null, today = todayKey()): string | null {
  const since = addDays(today, -21)
  const minutes = sessionsFor(data, petId)
    .filter((session) => session.date >= since && !session.manual)
    .map((session) => Number(session.time.slice(0, 2)) * 60 + Number(session.time.slice(3)))
    .sort((a, b) => a - b)
  if (minutes.length < 5) return null
  const middle = minutes[Math.floor(minutes.length / 2)]
  // 시각이 들쭉날쭉하면 '평소 시간'이라고 말할 수 없다.
  if (minutes[Math.floor(minutes.length * 0.75)] - minutes[Math.floor(minutes.length * 0.25)] > 90) return null
  const rounded = Math.round(middle / 10) * 10
  const [hour, minute] = data.settings.brushTime.split(':').map(Number)
  const gap = Math.abs(rounded - (hour * 60 + minute))
  return Math.min(gap, 1440 - gap) >= 45 ? `${pad2(Math.floor(rounded / 60) % 24)}:${pad2(rounded % 60)}` : null
}

const bySlug = (slug: string) => HEALTH_ARTICLES.find((article) => article.slug === slug) as HealthArticle

/** 최근 관찰·나이에 맞는 글을 먼저, 없으면 날짜별로 돌아가며 고른다. */
export function pickTip(data: AppData, pet: Pet | null, today = todayKey()): { article: HealthArticle; reason: string | null } {
  const since = addDays(today, -14)
  const latest = getLatestRecordsByType(data, pet?.id ?? null, ['gum', 'breath', 'tartar'])
  const watch = [
    { record: latest.gum, normal: 'healthy', slug: 'healthy-vs-concerning-gums', reason: '최근 잇몸 관찰에 맞춰 골랐어요' },
    { record: latest.breath, normal: 'fresh', slug: 'why-bad-breath', reason: '최근 입 냄새 관찰에 맞춰 골랐어요' },
    { record: latest.tartar, normal: 'none', slug: 'why-tartar-forms', reason: '최근 치석 관찰에 맞춰 골랐어요' },
  ].find(({ record, normal }) => record && record.date >= since && record.value !== normal)
  if (watch) return { article: bySlug(watch.slug), reason: watch.reason }

  const dayNumber = Math.floor(fromDateKey(today).getTime() / 86_400_000)
  if (pet?.birthDate && pet.birthDate <= addDays(today, -3650) && dayNumber % 2 === 0) {
    return { article: bySlug('senior-oral-care'), reason: '나이에 맞춰 골랐어요' }
  }
  const rotation = HEALTH_ARTICLES.filter((article) => article.category === 'oral')
  return { article: rotation[dayNumber % rotation.length], reason: null }
}
