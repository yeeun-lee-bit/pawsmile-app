export type PetStage = 'puppy' | 'adult' | 'senior'
export type Sex = 'male' | 'female'

export interface Pet {
  id: string
  name: string
  breed: string
  /** YYYY-MM-DD */
  birthDate: string
  size?: 'small' | 'medium' | 'large'
  weightKg?: number
  sex: Sex
  avatar: string
  concerns: string[]
  /** YYYY-MM-DD */
  createdAt: string
}

export type BrushMethod = 'finger' | 'gauze' | 'brush'
export type Mood = 1 | 2 | 3 | 4 | 5

export interface BrushLog {
  id: string
  petId: string
  /** YYYY-MM-DD (local) */
  date: string
  /** ISO timestamp */
  completedAt: string
  durationSec: number
  method: BrushMethod
  mood: Mood
  memo?: string
}

export type PhotoAngle = 'front' | 'left' | 'right' | 'full'

export interface OralPhoto {
  id: string
  petId: string
  /** YYYY-MM-DD */
  date: string
  /** ISO timestamp, used to order photos taken on the same day */
  createdAt: string
  angle: PhotoAngle
  /** Local asset path or data URL */
  src: string
  /** Self-assessed oral condition, 0–100 */
  score?: number
  note?: string
}

export type Severity = 'low' | 'mid' | 'high'

export interface Observation {
  id: string
  petId: string
  /** YYYY-MM-DD */
  date: string
  symptoms: string[]
  severity: Severity
  memo?: string
}

export type TreatmentType = 'checkup' | 'scaling' | 'consult' | 'vaccine' | 'other'

export interface Treatment {
  id: string
  petId: string
  /** YYYY-MM-DD */
  date: string
  type: TreatmentType
  clinic: string
  vet?: string
  memo?: string
  /** Next scheduled visit, YYYY-MM-DD */
  nextDate?: string
}

export interface TrainingProgress {
  petId: string
  stepId: number
  /** YYYY-MM-DD */
  doneAt: string
}

export interface Settings {
  brushingReminder: boolean
  brushingTime: string
  photoReminder: boolean
  vetReminder: boolean
  weeklyReport: boolean
  marketing: boolean
  /** 고르지 않으면 기기 지역에 맞춥니다. */
  weightUnit?: 'kg' | 'lb'
  distanceUnit?: 'km' | 'mi'
  tempUnit?: 'c' | 'f'
}

export const HEALTH_KINDS = ['weight', 'bcs', 'meal', 'water', 'walk'] as const
export type HealthKind = (typeof HEALTH_KINDS)[number]

/** 보호자가 직접 남기는 건강 기록. 단위는 kg · ml · km · ℃로 저장합니다. */
export interface HealthEntry {
  id: string
  petId: string
  /** YYYY-MM-DD */
  date: string
  /** ISO timestamp */
  createdAt: string
  kind: HealthKind
  /** weight: kg, bcs: 1–9, water: ml */
  value?: number
  /** 식사량(자유 입력, 예: 60 g, 1 cup) */
  amount?: string
  minutes?: number
  distanceKm?: number
  tempC?: number
  memo?: string
}

/** 생애주기 체크리스트에서 확인한 항목 */
export interface CareCheck {
  petId: string
  itemId: string
  /** YYYY-MM-DD */
  doneAt: string
}

export interface AppState {
  guardianName: string
  pets: Pet[]
  activePetId: string | null
  brushing: BrushLog[]
  photos: OralPhoto[]
  observations: Observation[]
  treatments: Treatment[]
  training: TrainingProgress[]
  health: HealthEntry[]
  careChecks: CareCheck[]
  settings: Settings
}

export type NewPetInput = Pick<Pet, 'name' | 'breed' | 'birthDate' | 'sex' | 'avatar' | 'concerns' | 'size'> & {
  weightKg?: number
}
