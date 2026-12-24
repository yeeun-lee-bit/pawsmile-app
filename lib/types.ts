export type PetStage = 'puppy' | 'adult' | 'senior'
export type Sex = 'male' | 'female'

export interface Pet {
  id: string
  name: string
  breed: string
  /** YYYY-MM-DD */
  birthDate: string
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

export type TreatmentType = 'checkup' | 'scaling' | 'consult' | 'other'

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
  settings: Settings
}

export type NewPetInput = Pick<Pet, 'name' | 'breed' | 'birthDate' | 'sex' | 'avatar' | 'concerns'> & {
  weightKg?: number
}
