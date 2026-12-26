import { loadOldWebState, loadState, saveState } from './db'
import { addDays, isValidDateKey, isValidTimeKey, pad2, todayKey } from './date'
import { createId } from './id'
import { PROGRAM_STEP_IDS } from './program'
import { RECORD_TYPES } from './records'
import type {
  AppData,
  AppSettings,
  BrushSession,
  CharacterColor,
  DogSize,
  Gender,
  HealthRecord,
  Neutered,
  Pet,
  PetPhoto,
  ProgramProgress,
  RecordType,
  SmileAngle,
  SmilePhoto,
  WebExtras,
} from './types'
import { fromWebState, isWebState, toWebState } from './webFormat'

export const STORAGE_KEY = 'pawsmile.app.v1'

const MAX_PHOTO_LENGTH = 6_000_000
const CHARACTER_COLORS: CharacterColor[] = ['oat', 'sage', 'apricot', 'milk', 'cocoa']
const RECORD_TYPE_SET = new Set<string>(RECORD_TYPES)
const SMILE_ANGLES: SmileAngle[] = ['front', 'left', 'right', 'gum']

export function defaultSettings(): AppSettings {
  return {
    soundEnabled: true,
    musicEnabled: false,
    brushTime: '20:00',
    notificationsEnabled: false,
  }
}

export function createDefaultData(): AppData {
  return {
    version: 1,
    onboardedAt: null,
    heroPhoto: null,
    caregiverName: '',
    caregiverPhoto: null,
    pets: [],
    activePetId: null,
    brushSessions: [],
    records: [],
    smilePhotos: [],
    programProgress: {},
    settings: defaultSettings(),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function safeDataUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (value.length > MAX_PHOTO_LENGTH) return null
  if (!/^data:image\/(png|jpe?g|webp);base64,/i.test(value)) return null
  return value
}

function safePhoto(value: unknown): PetPhoto | null {
  if (!isRecord(value)) return null
  if (value.kind === 'image') {
    const dataUrl = safeDataUrl(value.dataUrl)
    return dataUrl ? { kind: 'image', dataUrl } : null
  }
  if (value.kind === 'character' && CHARACTER_COLORS.includes(value.color as CharacterColor)) {
    return { kind: 'character', color: value.color as CharacterColor }
  }
  return null
}

function safePetId(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 && value.length <= 80 ? value : null
}

function normalizePet(value: unknown): Pet | null {
  if (!isRecord(value)) return null
  const now = new Date().toISOString()
  const id = safePetId(value.id) ?? createId('pet')
  const name = text(value.name, 24)
  const breed = text(value.breed, 40)
  const birthDate = isValidDateKey(value.birthDate) ? value.birthDate : ''
  const rawWeight = value.weightKg
  const weightKg =
    typeof rawWeight === 'number' && Number.isFinite(rawWeight) && rawWeight > 0 && rawWeight <= 200
      ? Math.round(rawWeight * 10) / 10
      : null
  const sizes: DogSize[] = ['small', 'medium', 'large', '']
  const genders: Gender[] = ['male', 'female', '']
  const neuteredValues: Neutered[] = ['yes', 'no', 'unknown', '']

  return {
    id,
    name,
    breed,
    gender: genders.includes(value.gender as Gender) ? (value.gender as Gender) : '',
    birthDate,
    weightKg,
    size: sizes.includes(value.size as DogSize) ? (value.size as DogSize) : '',
    neutered: neuteredValues.includes(value.neutered as Neutered) ? (value.neutered as Neutered) : '',
    photo: safePhoto(value.photo),
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : now,
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : now,
  }
}

function normalizeRecord(value: unknown): HealthRecord | null {
  if (!isRecord(value)) return null
  if (typeof value.type !== 'string' || !RECORD_TYPE_SET.has(value.type)) return null
  if (!isValidDateKey(value.date)) return null
  const time = isValidTimeKey(value.time) ? value.time : '12:00'
  return {
    id: safePetId(value.id) ?? createId('rec'),
    petId: safePetId(value.petId),
    date: value.date,
    time,
    type: value.type as RecordType,
    value: text(value.value, 80),
    detail: text(value.detail, 2000),
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : new Date().toISOString(),
  }
}

function normalizeBrushSession(value: unknown): BrushSession | null {
  if (!isRecord(value)) return null
  if (!isValidDateKey(value.date)) return null
  const time = isValidTimeKey(value.time) ? value.time : '12:00'
  const durationSec =
    typeof value.durationSec === 'number' && Number.isFinite(value.durationSec)
      ? Math.max(0, Math.min(7200, Math.round(value.durationSec)))
      : 0
  const fallback = new Date(`${value.date}T${time}:00`).toISOString()
  return {
    id: safePetId(value.id) ?? createId('brush'),
    petId: safePetId(value.petId),
    date: value.date,
    time,
    startedAt: typeof value.startedAt === 'string' ? value.startedAt : fallback,
    completedAt: typeof value.completedAt === 'string' ? value.completedAt : fallback,
    durationSec,
    manual: value.manual === true,
  }
}

function normalizeSmilePhoto(value: unknown): SmilePhoto | null {
  if (!isRecord(value)) return null
  const dataUrl = safeDataUrl(value.dataUrl)
  if (!dataUrl) return null
  if (!isValidDateKey(value.date)) return null
  const time = isValidTimeKey(value.time) ? value.time : '12:00'
  return {
    id: safePetId(value.id) ?? createId('smile'),
    petId: safePetId(value.petId),
    date: value.date,
    time,
    angle: SMILE_ANGLES.includes(value.angle as SmileAngle) ? (value.angle as SmileAngle) : 'front',
    dataUrl,
    note: text(value.note, 300),
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : new Date().toISOString(),
  }
}

function normalizeSettings(value: unknown): AppSettings {
  const defaults = defaultSettings()
  if (!isRecord(value)) return defaults
  return {
    soundEnabled: typeof value.soundEnabled === 'boolean' ? value.soundEnabled : defaults.soundEnabled,
    musicEnabled: typeof value.musicEnabled === 'boolean' ? value.musicEnabled : defaults.musicEnabled,
    brushTime: isValidTimeKey(value.brushTime) ? value.brushTime : defaults.brushTime,
    notificationsEnabled:
      typeof value.notificationsEnabled === 'boolean'
        ? value.notificationsEnabled
        : defaults.notificationsEnabled,
  }
}

function normalizeProgramProgress(value: unknown): ProgramProgress {
  if (!isRecord(value)) return {}
  const result: ProgramProgress = {}
  for (const [key, steps] of Object.entries(value)) {
    if (typeof key !== 'string' || key.length > 80 || !Array.isArray(steps)) continue
    const validSteps = Array.from(
      new Set(steps.filter((step): step is string => typeof step === 'string' && PROGRAM_STEP_IDS.includes(step))),
    )
    if (validSteps.length > 0) result[key] = validSteps
  }
  return result
}

function normalizeWeb(value: unknown): WebExtras | undefined {
  if (!isRecord(value)) return undefined
  const web: WebExtras = {}
  if (isRecord(value.items)) {
    const items = Object.entries(value.items).filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1]))
    if (items.length > 0) web.items = Object.fromEntries(items)
  }
  if (isRecord(value.rest)) web.rest = value.rest
  if (isRecord(value.settings)) web.settings = value.settings
  return Object.keys(web).length > 0 ? web : undefined
}

export function normalizeData(raw: unknown): AppData | null {
  if (!isRecord(raw) || raw.version !== 1) return null
  if (!Array.isArray(raw.pets)) return null

  const pets: Pet[] = []
  const seenPetIds = new Set<string>()
  for (const item of raw.pets.slice(0, 30)) {
    const pet = normalizePet(item)
    if (!pet) continue
    if (seenPetIds.has(pet.id)) pet.id = createId('pet')
    seenPetIds.add(pet.id)
    pets.push(pet)
  }

  const records = Array.isArray(raw.records)
    ? raw.records
        .slice(0, 20_000)
        .map(normalizeRecord)
        .filter((item): item is HealthRecord => Boolean(item))
    : []

  const brushSessions = Array.isArray(raw.brushSessions)
    ? raw.brushSessions
        .slice(0, 20_000)
        .map(normalizeBrushSession)
        .filter((item): item is BrushSession => Boolean(item))
    : []

  const smilePhotos = Array.isArray(raw.smilePhotos)
    ? raw.smilePhotos
        .slice(0, 3_000)
        .map(normalizeSmilePhoto)
        .filter((item): item is SmilePhoto => Boolean(item))
    : []

  const requestedActive = safePetId(raw.activePetId)
  const activePetId =
    requestedActive && pets.some((pet) => pet.id === requestedActive)
      ? requestedActive
      : (pets[0]?.id ?? null)

  // 이전 버전은 처음 고른 사진을 등록한 아이에게 넘기지 않았다. 아이가 하나이고 사진이 비어 있으면 그 아이의 사진이다.
  let heroPhoto = safeDataUrl(raw.heroPhoto)
  if (heroPhoto && pets.length === 1 && pets[0].photo === null) {
    pets[0].photo = { kind: 'image', dataUrl: heroPhoto }
    heroPhoto = null
  }

  const web = normalizeWeb(raw.web)
  return {
    version: 1,
    onboardedAt: typeof raw.onboardedAt === 'string' ? raw.onboardedAt : null,
    heroPhoto,
    caregiverName: text(raw.caregiverName, 24),
    caregiverPhoto: safeDataUrl(raw.caregiverPhoto),
    pets,
    activePetId,
    brushSessions,
    records,
    smilePhotos,
    programProgress: normalizeProgramProgress(raw.programProgress),
    settings: normalizeSettings(raw.settings),
    ...(web ? { web } : {}),
  }
}

export type LoadStatus = 'empty' | 'loaded' | 'recovered'

function loadLegacyData(): { data: AppData; status: LoadStatus } {
  if (typeof window === 'undefined') return { data: createDefaultData(), status: 'empty' }
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return { data: createDefaultData(), status: 'recovered' }
  }
  if (!raw) return { data: createDefaultData(), status: 'empty' }

  try {
    const normalized = normalizeData(JSON.parse(raw))
    if (!normalized) throw new Error('Invalid PAWSMILE data')
    return { data: normalized, status: 'loaded' }
  } catch {
    try {
      // 앱을 켤 때마다 같은 원본의 복사본이 늘어나지 않도록 한 번만 보관한다.
      const prefix = `${STORAGE_KEY}.recovery.`
      if (Object.keys(window.localStorage).some((key) => key.startsWith(prefix))) {
        return { data: createDefaultData(), status: 'recovered' }
      }
      const stamp = new Date().toISOString().replace(/[:.]/g, '-')
      window.localStorage.setItem(`${prefix}${stamp}`, raw)
    } catch {
      // Recovery copy is best-effort; the original value is left untouched below.
      return { data: createDefaultData(), status: 'recovered' }
    }
    return { data: createDefaultData(), status: 'recovered' }
  }
}

export async function loadStoredData(): Promise<{ data: AppData; status: LoadStatus }> {
  try {
    const raw = await loadState()
    if (raw !== undefined) {
      const data = normalizeData(raw)
      if (!data) throw new Error('Invalid IndexedDB data')
      return { data, status: 'loaded' }
    }
  } catch {
    // Do not overwrite an unreadable database with an empty state.
    return { data: loadLegacyData().data, status: 'recovered' }
  }
  const legacy = loadLegacyData()
  if (legacy.status !== 'empty') return legacy
  // 같은 주소에서 쓰던 이전 웹 버전의 기록이 있으면 읽어서 옮긴다. 원본 저장소는 건드리지 않는다.
  const old = await loadOldWebState().catch(() => undefined)
  const data = isWebState(old) ? normalizeData(fromWebState(old)) : null
  return data ? { data, status: 'loaded' } : legacy
}

/** '기록 모두 지우기' 때 이전 버전이 localStorage에 남긴 원본과 복구본까지 지운다. */
export function clearLegacyData(): void {
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (key === STORAGE_KEY || key === BACKUP_KEY || key.startsWith(`${STORAGE_KEY}.recovery.`)) {
        window.localStorage.removeItem(key)
      }
    }
  } catch {
    // localStorage를 쓸 수 없으면 지울 이전 데이터도 없다.
  }
}

export async function saveStoredData(data: AppData): Promise<boolean> {
  try {
    await saveState(data)
    return true
  } catch {
    return false
  }
}

export function serializeBackup(data: AppData): string {
  return JSON.stringify({ app: 'PAWSMILE', version: 1, exportedAt: new Date().toISOString(), state: toWebState(data) }, null, 2)
}

export function parseBackup(text: string): AppData | null {
  try {
    const raw: unknown = JSON.parse(text)
    // 웹·앱 공통 형식 → 웹의 상태만 있는 파일 → 앱의 이전 형식 순서로 확인한다.
    const state = isRecord(raw) && raw.app === 'PAWSMILE' && raw.version === 1 ? raw.state : raw
    return normalizeData(isWebState(state) ? fromWebState(state) : state)
  } catch {
    return null
  }
}

export function backupFileName(now = new Date()): string {
  return `pawsmile-backup-${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}.json`
}

const BACKUP_KEY = 'pawsmile.lastBackup'

/** 백업을 내보낸 날. 기록 자체가 아니라 안내에만 쓰므로 기록 데이터와 따로 둔다. */
export function markBackup(): void {
  try {
    window.localStorage.setItem(BACKUP_KEY, todayKey())
  } catch {
    // 저장하지 못해도 백업 파일에는 영향이 없다.
  }
}

export function lastBackupDate(): string | null {
  try {
    const value = window.localStorage.getItem(BACKUP_KEY)
    return isValidDateKey(value) ? value : null
  } catch {
    return null
  }
}

/** 기록이 쌓였는데(20개 이상) 30일 넘게 백업하지 않았을 때만 안내한다. */
export function shouldSuggestBackup(data: AppData, today = todayKey()): boolean {
  if (data.brushSessions.length + data.records.length + data.smilePhotos.length < 20) return false
  const last = lastBackupDate()
  return !last || last < addDays(today, -30)
}
