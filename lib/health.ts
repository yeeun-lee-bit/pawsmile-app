import { tr } from './i18n'
import { waterFromMl, waterUnit, weightFromKg, distanceFromKm, tempFromC, tempSymbol, type Units } from './units'
import type { AppState, HealthEntry, HealthKind } from './types'

export const KIND_LABEL: Record<HealthKind, string> = {
  weight: tr('체중'),
  bcs: tr('체형'),
  meal: tr('식사'),
  water: tr('음수'),
  walk: tr('산책'),
}

export function petHealth(state: AppState, petId: string, kind?: HealthKind): HealthEntry[] {
  return state.health
    .filter((h) => h.petId === petId && (!kind || h.kind === kind))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
}

export function bcsBand(score: number): string {
  if (score <= 3) return tr('마른 편')
  if (score <= 5) return tr('이상적 범위')
  return tr('과체중 쪽')
}

export function describeEntry(h: HealthEntry, units: Units): string {
  switch (h.kind) {
    case 'weight':
      return `${weightFromKg(h.value ?? 0, units.weight)} ${units.weight}`
    case 'bcs':
      return `BCS ${h.value}/9 · ${bcsBand(h.value ?? 0)}`
    case 'water':
      return `${waterFromMl(h.value ?? 0, units.weight)} ${waterUnit(units.weight)}`
    case 'meal':
      return h.amount ?? ''
    case 'walk':
      return [
        h.minutes !== undefined ? tr('{0}분', [h.minutes]) : '',
        h.distanceKm !== undefined ? `${distanceFromKm(h.distanceKm, units.distance)} ${units.distance}` : '',
        h.tempC !== undefined ? `${tempFromC(h.tempC, units.temp)}${tempSymbol(units.temp)}` : '',
      ].filter(Boolean).join(' · ')
  }
}

/** 날짜별 합계(오래된 날짜부터) */
export function dailyTotals(entries: HealthEntry[], pick: (h: HealthEntry) => number | undefined) {
  const sums = new Map<string, number>()
  for (const h of entries) {
    const v = pick(h)
    if (v !== undefined) sums.set(h.date, (sums.get(h.date) ?? 0) + v)
  }
  return [...sums].sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => ({ date, value }))
}
