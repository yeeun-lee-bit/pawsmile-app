import { addDays, addMonths, dateKey } from './dates'
import type { AppState, HealthEntry, BrushLog, BrushMethod, Mood, Observation, OralPhoto, Pet, Settings, Treatment } from './types'
import { tr } from '@/lib/i18n'

export const DEFAULT_SETTINGS: Settings = {
  brushingReminder: true,
  brushingTime: '21:30',
  photoReminder: true,
  vetReminder: true,
  weeklyReport: true,
  marketing: false,
}

export const DEFAULT_GUARDIAN = tr("하은")

const MIRU_DONE_OFFSETS = [
  1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 27, 28, 29, 30, 31,
  33, 34, 35, 36, 38, 39, 40, 42, 43, 45,
]

const MARU_DONE_OFFSETS = [0, 2, 3, 5, 8, 9, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38, 41, 44]

function makePet(partial: Omit<Pet, 'id'> & { id: string }): Pet {
  return partial
}

function brushLogsFor(petId: string, offsets: number[], now: Date, variant: 'miru' | 'maru'): BrushLog[] {
  return offsets.map((offset, i) => {
    const day = addDays(now, -offset)
    const durationSec =
      variant === 'miru' ? 108 + ((i * 13) % 19) + (offset % 4) * 3 : 36 + ((i * 7) % 26)
    const methods: BrushMethod[] = variant === 'miru' ? ['gauze', 'gauze', 'brush', 'gauze'] : ['finger', 'finger', 'gauze']
    const method = methods[i % methods.length]
    const mood = (variant === 'miru' ? 3 + (i % 3) : 2 + (i % 3)) as Mood
    const completedAt = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      variant === 'miru' ? 20 + (i % 2) : 9 + (i % 2),
      8 + ((i * 11) % 45),
      0,
    ).toISOString()
    return {
      id: `seed-brush-${variant}-${offset}`,
      petId,
      date: dateKey(day),
      completedAt,
      durationSec,
      method,
      mood,
    }
  })
}

/** 체험 모드에서 그래프를 보여 주기 위한 예시 값입니다. 저장되지 않습니다. */
function demoHealth(petId: string, now: Date): HealthEntry[] {
  const entry = (offset: number, kind: HealthEntry['kind'], extra: Partial<HealthEntry>): HealthEntry => {
    const day = addDays(now, -offset)
    return { id: `seed-health-${kind}-${offset}`, petId, date: dateKey(day), createdAt: day.toISOString(), kind, ...extra }
  }
  return [
    ...[[84, 4.5], [63, 4.4], [42, 4.3], [21, 4.3], [2, 4.2]].map(([o, v]) => entry(o, 'weight', { value: v })),
    entry(42, 'bcs', { value: 6 }),
    entry(2, 'bcs', { value: 5 }),
    ...[[6, 25, 1.2], [4, 35, 1.8], [3, 20, 0.9], [1, 30, 1.5]].map(([o, m, d]) => entry(o, 'walk', { minutes: m, distanceKm: d })),
    ...[[2, 260], [1, 310]].map(([o, v]) => entry(o, 'water', { value: v })),
    entry(1, 'meal', { amount: '80 g' }),
  ]
}

export function createDemoState(now = new Date()): AppState {
  const miruId = 'pet-miru'
  const maruId = 'pet-maru'

  const miru = makePet({
    id: miruId,
    name: tr("미루"),
    breed: tr("말티푸"),
    birthDate: dateKey(addMonths(now, -(4 * 12 + 2))),
    weightKg: 4.2,
    sex: 'female',
    avatar: '/images/pet-miru.png',
    concerns: ['gums', 'bad-breath'],
    createdAt: dateKey(addDays(now, -58)),
  })

  const maru = makePet({
    id: maruId,
    name: tr("마루"),
    breed: tr("토이푸들"),
    birthDate: dateKey(addMonths(now, -7)),
    weightKg: 2.3,
    sex: 'male',
    avatar: '/images/pet-maru.png',
    concerns: ['new'],
    createdAt: dateKey(addDays(now, -21)),
  })

  const photos: OralPhoto[] = [
    {
      id: 'seed-photo-1',
      petId: miruId,
      date: dateKey(addDays(now, -38)),
      createdAt: new Date(addDays(now, -38).setHours(19, 20)).toISOString(),
      angle: 'right',
      src: '/images/oral-before.png',
      score: 54,
      note: tr("오른쪽 어금니 안쪽에 치석이 보이기 시작했어요."),
    },
    {
      id: 'seed-photo-2',
      petId: miruId,
      date: dateKey(addDays(now, -24)),
      createdAt: new Date(addDays(now, -24).setHours(19, 35)).toISOString(),
      angle: 'right',
      src: '/images/oral-mid.png',
      score: 64,
      note: tr("치석 가장자리가 옅어졌어요. 양치를 꾸준히 하고 있어요."),
    },
    {
      id: 'seed-photo-3',
      petId: miruId,
      date: dateKey(addDays(now, -11)),
      createdAt: new Date(addDays(now, -11).setHours(20, 10)).toISOString(),
      angle: 'front',
      src: '/images/oral-smile.png',
      score: 76,
      note: tr("앞니가 전보다 밝아졌어요. 입냄새도 많이 줄었어요."),
    },
    {
      id: 'seed-photo-4',
      petId: miruId,
      date: dateKey(addDays(now, -3)),
      createdAt: new Date(addDays(now, -3).setHours(19, 55)).toISOString(),
      angle: 'left',
      src: '/images/oral-after.png',
      score: 84,
      note: tr("잇몸 색이 건강한 분홍빛으로 돌아왔어요."),
    },
  ]

  const observations: Observation[] = [
    {
      id: 'seed-obs-1',
      petId: miruId,
      date: dateKey(addDays(now, -13)),
      symptoms: ['bad-breath'],
      severity: 'mid',
      memo: tr("아침에 유독 냄새가 강해요. 양치 후에는 괜찮습니다."),
    },
    {
      id: 'seed-obs-2',
      petId: miruId,
      date: dateKey(addDays(now, -3)),
      symptoms: ['gums'],
      severity: 'low',
      memo: tr("어금니 쪽 잇몸이 살짝 붉어 보여서 사진으로 남겨두었어요."),
    },
  ]

  const treatments: Treatment[] = [
    {
      id: 'seed-treat-1',
      petId: miruId,
      date: dateKey(addDays(now, -420)),
      type: 'scaling',
      clinic: tr("포스동물의료센터"),
      vet: tr("김서연 수의사"),
      memo: tr("첫 구강 스케일링. 회복 양호, 1년 후 재검진 권장."),
    },
    {
      id: 'seed-treat-2',
      petId: miruId,
      date: dateKey(addDays(now, -96)),
      type: 'checkup',
      clinic: tr("포스동물의료센터"),
      vet: tr("김서연 수의사"),
      memo: tr("치석 1기. 양치 습관을 시작하기로 했어요."),
      nextDate: dateKey(addDays(now, 9)),
    },
    {
      id: 'seed-treat-3',
      petId: maruId,
      date: dateKey(addDays(now, -150)),
      type: 'checkup',
      clinic: tr("포스동물의료센터"),
      vet: tr("김서연 수의사"),
      memo: tr("유치 교체 시기. 양치 적응을 천천히 시작하기로 했어요."),
      nextDate: dateKey(addDays(now, 54)),
    },
  ]

  return {
    guardianName: DEFAULT_GUARDIAN,
    pets: [miru, maru],
    activePetId: miruId,
    brushing: [
      ...brushLogsFor(miruId, MIRU_DONE_OFFSETS, now, 'miru'),
      ...brushLogsFor(maruId, MARU_DONE_OFFSETS, now, 'maru'),
    ],
    photos,
    observations,
    treatments,
    health: demoHealth(miruId, now),
    careChecks: [],
    training: [
      { petId: miruId, stepId: 1, doneAt: dateKey(addDays(now, -21)) },
      { petId: miruId, stepId: 2, doneAt: dateKey(addDays(now, -19)) },
      { petId: miruId, stepId: 3, doneAt: dateKey(addDays(now, -15)) },
      { petId: miruId, stepId: 4, doneAt: dateKey(addDays(now, -9)) },
    ],
    settings: { ...DEFAULT_SETTINGS },
  }
}

export function createEmptyState(guardianName = tr("보호자")): AppState {
  return {
    guardianName,
    pets: [],
    activePetId: null,
    brushing: [],
    photos: [],
    observations: [],
    treatments: [],
    training: [],
    health: [],
    careChecks: [],
    settings: { ...DEFAULT_SETTINGS },
  }
}
