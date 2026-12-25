export type DogSize = 'small' | 'medium' | 'large' | ''
export type Gender = 'male' | 'female' | ''
export type Neutered = 'yes' | 'no' | 'unknown' | ''

export type CharacterColor = 'oat' | 'sage' | 'apricot' | 'milk' | 'cocoa'

export type PetPhoto =
  | { kind: 'image'; dataUrl: string }
  | { kind: 'character'; color: CharacterColor }

export interface Pet {
  id: string
  name: string
  breed: string
  gender: Gender
  birthDate: string
  weightKg: number | null
  size: DogSize
  neutered: Neutered
  photo: PetPhoto | null
  createdAt: string
  updatedAt: string
}

export type RecordType =
  | 'oral'
  | 'tartar'
  | 'gum'
  | 'breath'
  | 'appetite'
  | 'weight'
  | 'vet'
  | 'medication'
  | 'note'

export interface HealthRecord {
  id: string
  petId: string | null
  date: string
  time: string
  type: RecordType
  value: string
  detail: string
  createdAt: string
}

export interface BrushSession {
  id: string
  petId: string | null
  date: string
  time: string
  startedAt: string
  completedAt: string
  durationSec: number
  manual: boolean
}

export type SmileAngle = 'front' | 'left' | 'right' | 'gum'

export interface SmilePhoto {
  id: string
  petId: string | null
  date: string
  time: string
  angle: SmileAngle
  dataUrl: string
  note: string
  createdAt: string
}

export interface AppSettings {
  soundEnabled: boolean
  musicEnabled: boolean
  brushTime: string
  notificationsEnabled: boolean
}

export type ProgramProgress = Record<string, string[]>

export interface AppData {
  version: 1
  onboardedAt: string | null
  heroPhoto: string | null
  caregiverName: string
  pets: Pet[]
  activePetId: string | null
  brushSessions: BrushSession[]
  records: HealthRecord[]
  smilePhotos: SmilePhoto[]
  programProgress: ProgramProgress
  settings: AppSettings
}

export interface PetInput {
  name: string
  breed: string
  gender: Gender
  birthDate: string
  weightKg: number | null
  size: DogSize
  neutered: Neutered
  photo: PetPhoto | null
}

export interface BrushSessionInput {
  date?: string
  time?: string
  durationSec: number
  manual?: boolean
  startedAt?: Date
  completedAt?: Date
}

export interface RecordInput {
  date: string
  time: string
  type: RecordType
  value: string
  detail: string
}

export interface SmilePhotoInput {
  dataUrl: string
  angle: SmileAngle
  date?: string
  time?: string
  note?: string
}
