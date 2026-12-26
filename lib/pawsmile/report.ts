import { addDays, ageLabel, formatDateWithWeekday, formatDotDate, formatFullDate, todayKey } from './date'
import { getRecordPresentation, type RecordTone } from './records'
import {
  getBestStreak,
  getBrushedDates,
  getBrushingRate,
  getLatestWeight,
  getStreak,
  getWeightSeries,
  recordsFor,
  sessionsFor,
  smilesFor,
  type BrushingRate,
  type WeightPoint,
} from './selectors'
import type { AppData, HealthRecord, Pet, RecordType } from './types'

export interface ReportItem {
  id: string
  date: string
  time: string
  type: RecordType
  typeLabel: string
  title: string
  detail: string
  tone: RecordTone
}

export interface ReportObservation {
  type: RecordType
  typeLabel: string
  title: string
  detail: string
  tone: RecordTone
  date: string
  time: string
}

export interface HealthReport {
  periodDays: number
  startDate: string
  endDate: string
  generatedAt: string
  pet: {
    name: string
    breed: string
    age: string | null
    birthDate: string
  } | null
  brushing: BrushingRate & {
    totalSessions: number
    currentStreak: number
    bestStreak: number
  }
  weights: {
    entries: WeightPoint[]
    first: WeightPoint | null
    latest: WeightPoint | null
    change: number | null
    profileWeight: number | null
  }
  observations: ReportObservation[]
  visits: ReportItem[]
  medications: ReportItem[]
  notes: ReportItem[]
  photos: { count: number; latestDate: string | null }
  entryCount: number
  hasData: boolean
}

function toReportItem(record: HealthRecord): ReportItem {
  const presentation = getRecordPresentation(record)
  return {
    id: record.id,
    date: record.date,
    time: record.time,
    type: record.type,
    typeLabel: presentation.typeLabel,
    title: presentation.title,
    detail: presentation.detail,
    tone: presentation.tone,
  }
}

function inRange(date: string, startDate: string, endDate: string): boolean {
  return date >= startDate && date <= endDate
}

export function buildHealthReport(
  data: AppData,
  pet: Pet | null,
  periodDays: number,
  today = todayKey(),
): HealthReport {
  const petId = pet?.id ?? null
  const startDate = addDays(today, -(periodDays - 1))
  const endDate = today
  const dates = getBrushedDates(data, petId)
  const periodSessions = sessionsFor(data, petId).filter((session) => inRange(session.date, startDate, endDate))
  const periodRecords = recordsFor(data, petId)
    .filter((record) => inRange(record.date, startDate, endDate))
    .sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)))
  const periodPhotos = smilesFor(data, petId).filter((photo) => inRange(photo.date, startDate, endDate))

  const rate = getBrushingRate(data, petId, periodDays, today)
  const weightSeries = getWeightSeries(data, petId).filter((point) => inRange(point.date, startDate, endDate))
  const latestWeight = getLatestWeight(data, pet)
  const first = weightSeries[0] ?? null
  const latest = weightSeries[weightSeries.length - 1] ?? null
  const change = weightSeries.length >= 2 && first && latest ? Math.round((latest.kg - first.kg) * 10) / 10 : null

  const latestByType = new Map<RecordType, HealthRecord>()
  for (const record of periodRecords) latestByType.set(record.type, record)
  const observations: ReportObservation[] = []
  for (const type of ['oral', 'tartar', 'gum', 'breath'] as RecordType[]) {
    const record = latestByType.get(type)
    if (!record) continue
    const item = toReportItem(record)
    observations.push({
      type,
      typeLabel: item.typeLabel,
      title: item.title,
      detail: item.detail,
      tone: item.tone,
      date: record.date,
      time: record.time,
    })
  }

  const visits = periodRecords.filter((record) => record.type === 'vet').map(toReportItem)
  const medications = periodRecords.filter((record) => record.type === 'medication').map(toReportItem)
  const notes = periodRecords.filter((record) => record.type === 'note').map(toReportItem)

  const sortedPhotos = [...periodPhotos].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
  )
  const entryCount = periodRecords.length + periodSessions.length + periodPhotos.length

  return {
    periodDays,
    startDate,
    endDate,
    generatedAt: new Date().toISOString(),
    pet: pet
      ? {
          name: pet.name || '우리 아이',
          breed: pet.breed,
          age: ageLabel(pet.birthDate),
          birthDate: pet.birthDate,
        }
      : null,
    brushing: {
      ...rate,
      totalSessions: periodSessions.length,
      currentStreak: getStreak(dates, today),
      bestStreak: getBestStreak(dates),
    },
    weights: {
      entries: weightSeries,
      first,
      latest,
      change,
      profileWeight: latestWeight?.source === 'profile' ? latestWeight.kg : null,
    },
    observations,
    visits,
    medications,
    notes,
    photos: {
      count: periodPhotos.length,
      latestDate: sortedPhotos[sortedPhotos.length - 1]?.date ?? null,
    },
    entryCount,
    hasData: entryCount > 0,
  }
}

export function formatReportText(report: HealthReport): string {
  const lines: string[] = []
  const name = report.pet?.name ?? '우리 아이'
  lines.push('[PAWSMILE 건강 리포트]')
  lines.push(`${name} · 최근 ${report.periodDays}일`)
  lines.push(`${formatFullDate(report.startDate)} ~ ${formatFullDate(report.endDate)}`)
  lines.push('')

  if (report.pet) {
    const info = [report.pet.breed, report.pet.age].filter(Boolean).join(' · ')
    if (info) lines.push(`아이 정보: ${info}`)
  }

  lines.push('')
  lines.push('■ 양치 기록')
  lines.push(
    `- 실천한 날: ${report.brushing.done}일 / 기록한 기간 ${report.brushing.total}일 (${report.brushing.rate}%)`,
  )
  lines.push(`- 양치 횟수: ${report.brushing.totalSessions}회`)
  lines.push(`- 현재 연속 ${report.brushing.currentStreak}일 · 최고 연속 ${report.brushing.bestStreak}일`)

  lines.push('')
  lines.push('■ 몸무게')
  if (report.weights.latest) {
    lines.push(`- 최근 기록: ${report.weights.latest.kg} kg (${formatDotDate(report.weights.latest.date)})`)
    if (report.weights.change !== null && report.weights.first) {
      const sign = report.weights.change > 0 ? '+' : ''
      lines.push(
        `- 기간 변화: ${sign}${report.weights.change} kg (${formatDotDate(report.weights.first.date)} 기준)`,
      )
    } else {
      lines.push('- 기간 내 변화를 계산할 기록이 부족해요.')
    }
  } else if (report.weights.profileWeight) {
    lines.push(`- 등록된 몸무게: ${report.weights.profileWeight} kg (기간 내 측정 기록 없음)`)
  } else {
    lines.push('- 기록된 몸무게가 없어요.')
  }

  lines.push('')
  lines.push('■ 최근 구강 관찰')
  if (report.observations.length === 0) {
    lines.push('- 기간 내 기록이 없어요.')
  } else {
    for (const item of report.observations) {
      const detail = item.detail ? ` — ${item.detail}` : ''
      lines.push(`- ${item.typeLabel}: ${item.title}${detail} (${formatDotDate(item.date)})`)
    }
  }

  if (report.visits.length > 0) {
    lines.push('')
    lines.push('■ 병원 방문')
    for (const item of report.visits) {
      lines.push(`- ${formatDotDate(item.date)} ${item.title}${item.detail ? ` — ${item.detail}` : ''}`)
    }
  }

  if (report.medications.length > 0) {
    lines.push('')
    lines.push('■ 치료·투약')
    for (const item of report.medications) {
      lines.push(`- ${formatDotDate(item.date)} ${item.title}${item.detail ? ` — ${item.detail}` : ''}`)
    }
  }

  if (report.notes.length > 0) {
    lines.push('')
    lines.push('■ 건강 메모')
    for (const item of report.notes) {
      lines.push(`- ${formatDotDate(item.date)} ${item.detail}`)
    }
  }

  if (report.photos.count > 0) {
    lines.push('')
    lines.push(`■ 구강 사진: ${report.photos.count}장 (최근 ${report.photos.latestDate ? formatDateWithWeekday(report.photos.latestDate) : '-'})`)
  }

  lines.push('')
  lines.push('※ 이 리포트는 보호자가 기록한 내용을 정리한 참고 자료이며, 의학적 진단이 아닙니다.')
  return lines.join('\n')
}
