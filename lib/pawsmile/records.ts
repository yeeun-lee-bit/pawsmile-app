import type { HealthRecord, RecordType } from './types'

export type RecordTone = 'good' | 'neutral' | 'concern'

export const RECORD_TYPES: RecordType[] = [
  'oral',
  'tartar',
  'gum',
  'breath',
  'appetite',
  'weight',
  'vet',
  'medication',
  'note',
]

export const RECORD_TYPE_META: Record<RecordType, { label: string; short: string; hint: string }> = {
  oral: { label: '구강 상태', short: '구강', hint: '오늘 본 입안의 전반적인 상태' },
  tartar: { label: '치석 관찰', short: '치석', hint: '치아에 보이는 변화를 있는 그대로' },
  gum: { label: '잇몸 상태', short: '잇몸', hint: '잇몸의 색과 부기, 출혈 여부' },
  breath: { label: '입 냄새', short: '입 냄새', hint: '가까이에서 느껴지는 냄새' },
  appetite: { label: '식욕', short: '식욕', hint: '평소와 비교한 식사량' },
  weight: { label: '몸무게', short: '몸무게', hint: 'kg 단위로 기록해요' },
  vet: { label: '병원 방문', short: '병원', hint: '방문한 병원과 이유' },
  medication: { label: '치료·투약', short: '투약', hint: '약 이름과 복용 방법' },
  note: { label: '건강 메모', short: '메모', hint: '그 밖에 기억하고 싶은 것' },
}

export interface RecordOption {
  value: string
  label: string
  tone: RecordTone
}

export const RECORD_OPTIONS: Partial<Record<RecordType, RecordOption[]>> = {
  oral: [
    { value: 'good', label: '전반적으로 깨끗해 보여요', tone: 'good' },
    { value: 'neutral', label: '조금 신경 쓰이는 부분이 있어요', tone: 'neutral' },
    { value: 'concern', label: '살펴봐야 할 변화가 있어요', tone: 'concern' },
  ],
  tartar: [
    { value: 'none', label: '치석이 거의 보이지 않아요', tone: 'good' },
    { value: 'mild', label: '조금 보이는 부분이 있어요', tone: 'neutral' },
    { value: 'obvious', label: '눈에 띄게 많이 보여요', tone: 'concern' },
  ],
  gum: [
    { value: 'healthy', label: '분홍빛으로 건강해 보여요', tone: 'good' },
    { value: 'mild', label: '평소보다 약간 붉어 보여요', tone: 'neutral' },
    { value: 'concern', label: '붓거나 피가 보여요', tone: 'concern' },
  ],
  breath: [
    { value: 'fresh', label: '냄새가 거의 없어요', tone: 'good' },
    { value: 'mild', label: '조금 나는 편이에요', tone: 'neutral' },
    { value: 'strong', label: '많이 나는 편이에요', tone: 'concern' },
  ],
  appetite: [
    { value: 'good', label: '평소처럼 잘 먹어요', tone: 'good' },
    { value: 'less', label: '평소보다 적게 먹어요', tone: 'neutral' },
    { value: 'poor', label: '거의 먹지 않아요', tone: 'concern' },
  ],
}

const OPTION_LOOKUP: Partial<Record<RecordType, Record<string, RecordOption>>> = Object.fromEntries(
  Object.entries(RECORD_OPTIONS).map(([type, options]) => [
    type,
    Object.fromEntries((options ?? []).map((option) => [option.value, option])),
  ]),
)

export function getRecordPresentation(record: Pick<HealthRecord, 'type' | 'value' | 'detail'>): {
  typeLabel: string
  title: string
  detail: string
  tone: RecordTone
} {
  const meta = RECORD_TYPE_META[record.type]

  if (record.type === 'weight') {
    return {
      typeLabel: meta.label,
      title: `${record.value} kg`,
      detail: record.detail,
      tone: 'good',
    }
  }

  if (record.type === 'vet') {
    return {
      typeLabel: meta.label,
      title: record.value ? `${record.value} 방문` : '병원 방문',
      detail: record.detail,
      tone: 'neutral',
    }
  }

  if (record.type === 'medication') {
    return {
      typeLabel: meta.label,
      title: record.value || '치료·투약',
      detail: record.detail,
      tone: 'neutral',
    }
  }

  if (record.type === 'note') {
    return {
      typeLabel: meta.label,
      title: '건강 메모',
      detail: record.detail,
      tone: 'neutral',
    }
  }

  const option = OPTION_LOOKUP[record.type]?.[record.value]
  return {
    typeLabel: meta.label,
    title: option?.label ?? record.value,
    detail: record.detail,
    tone: option?.tone ?? 'neutral',
  }
}

export const TONE_LABEL: Record<RecordTone, string> = {
  good: '좋아요',
  neutral: '관찰',
  concern: '살펴보기',
}
