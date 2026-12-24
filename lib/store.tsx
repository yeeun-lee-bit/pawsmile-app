'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react'
import { toast } from 'sonner'
import { dateKey } from './dates'
import { loadState, saveState } from './db'
import { createDemoState, createEmptyState, DEFAULT_SETTINGS } from './seed'
import type {
  AppState,
  BrushLog,
  BrushMethod,
  HealthEntry,
  Mood,
  NewPetInput,
  Observation,
  OralPhoto,
  Pet,
  PhotoAngle,
  Settings,
  Treatment,
  TreatmentType,
} from './types'
import { tr } from '@/lib/i18n'

function uid(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${random}`
}

type Action =
  | { type: 'setActivePet'; petId: string }
  | { type: 'addPet'; pet: Pet }
  | { type: 'updatePet'; petId: string; patch: Partial<Pet> }
  | { type: 'removePet'; petId: string }
  | { type: 'addBrush'; log: BrushLog }
  | { type: 'addPhoto'; photo: OralPhoto }
  | { type: 'updatePhoto'; photoId: string; patch: Partial<OralPhoto> }
  | { type: 'removePhoto'; photoId: string }
  | { type: 'addObservation'; observation: Observation }
  | { type: 'removeObservation'; observationId: string }
  | { type: 'addTreatment'; treatment: Treatment }
  | { type: 'removeTreatment'; treatmentId: string }
  | { type: 'setTrainingStep'; petId: string; stepId: number; done: boolean; date: string }
  | { type: 'addHealth'; entry: HealthEntry }
  | { type: 'removeHealth'; entryId: string }
  | { type: 'setCareCheck'; petId: string; itemId: string; done: boolean; date: string }
  | { type: 'updateSettings'; patch: Partial<Settings> }
  | { type: 'setGuardian'; name: string }
  | { type: 'resetAll' }
  | { type: 'loadDemo' }
  | { type: 'replace'; state: AppState }

/** 이전 버전에서 저장한 데이터에는 새 목록이 없습니다. 기존 값은 그대로 두고 빈 목록만 채웁니다. */
function normalize(state: AppState): AppState {
  return { ...state, health: state.health ?? [], careChecks: state.careChecks ?? [] }
}

/** 가장 최근 날짜의 체중을 프로필에 반영합니다. */
function withLatestWeight(state: AppState, petId: string): AppState {
  const latest = state.health
    .filter((h) => h.petId === petId && h.kind === 'weight')
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
    .at(-1)
  if (latest?.value === undefined) return state
  return { ...state, pets: state.pets.map((p) => (p.id === petId ? { ...p, weightKg: latest.value } : p)) }
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'setActivePet':
      return state.pets.some((p) => p.id === action.petId) ? { ...state, activePetId: action.petId } : state

    case 'addPet':
      return { ...state, pets: [...state.pets, action.pet], activePetId: action.pet.id }

    case 'updatePet':
      return {
        ...state,
        pets: state.pets.map((p) => (p.id === action.petId ? { ...p, ...action.patch, id: p.id } : p)),
      }

    case 'removePet': {
      const pets = state.pets.filter((p) => p.id !== action.petId)
      return {
        ...state,
        pets,
        activePetId: state.activePetId === action.petId ? (pets[0]?.id ?? null) : state.activePetId,
        brushing: state.brushing.filter((l) => l.petId !== action.petId),
        photos: state.photos.filter((p) => p.petId !== action.petId),
        observations: state.observations.filter((o) => o.petId !== action.petId),
        treatments: state.treatments.filter((t) => t.petId !== action.petId),
        training: state.training.filter((t) => t.petId !== action.petId),
        health: state.health.filter((h) => h.petId !== action.petId),
        careChecks: state.careChecks.filter((c) => c.petId !== action.petId),
      }
    }

    case 'addBrush':
      return { ...state, brushing: [...state.brushing, action.log] }

    case 'addPhoto':
      return { ...state, photos: [...state.photos, action.photo] }

    case 'updatePhoto':
      return {
        ...state,
        photos: state.photos.map((p) => (p.id === action.photoId ? { ...p, ...action.patch, id: p.id } : p)),
      }

    case 'removePhoto':
      return { ...state, photos: state.photos.filter((p) => p.id !== action.photoId) }

    case 'addObservation':
      return { ...state, observations: [action.observation, ...state.observations] }

    case 'removeObservation':
      return { ...state, observations: state.observations.filter((o) => o.id !== action.observationId) }

    case 'addTreatment':
      return { ...state, treatments: [action.treatment, ...state.treatments] }

    case 'removeTreatment':
      return { ...state, treatments: state.treatments.filter((t) => t.id !== action.treatmentId) }

    case 'setTrainingStep': {
      const rest = state.training.filter((t) => !(t.petId === action.petId && t.stepId === action.stepId))
      return action.done
        ? { ...state, training: [...rest, { petId: action.petId, stepId: action.stepId, doneAt: action.date }] }
        : { ...state, training: rest }
    }

    case 'addHealth': {
      const next = { ...state, health: [...state.health, action.entry] }
      return action.entry.kind === 'weight' ? withLatestWeight(next, action.entry.petId) : next
    }

    case 'removeHealth': {
      const entry = state.health.find((h) => h.id === action.entryId)
      const next = { ...state, health: state.health.filter((h) => h.id !== action.entryId) }
      return entry?.kind === 'weight' ? withLatestWeight(next, entry.petId) : next
    }

    case 'setCareCheck': {
      const rest = state.careChecks.filter((c) => !(c.petId === action.petId && c.itemId === action.itemId))
      return action.done
        ? { ...state, careChecks: [...rest, { petId: action.petId, itemId: action.itemId, doneAt: action.date }] }
        : { ...state, careChecks: rest }
    }

    case 'updateSettings':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    case 'setGuardian':
      return { ...state, guardianName: action.name }

    case 'resetAll':
      return createEmptyState(state.guardianName)

    case 'replace':
      return normalize(action.state)

    case 'loadDemo': {
      const demo = createDemoState()
      return { ...demo, guardianName: state.guardianName || demo.guardianName, settings: { ...demo.settings } }
    }

    default:
      return state
  }
}

export interface AppActions {
  setActivePet: (petId: string) => void
  addPet: (input: NewPetInput) => Pet
  updatePet: (petId: string, patch: Partial<Pet>) => void
  removePet: (petId: string) => void
  logBrushing: (input: {
    petId: string
    durationSec: number
    method: BrushMethod
    mood: Mood
    memo?: string
    date?: string
  }) => BrushLog
  addPhoto: (input: { petId: string; angle: PhotoAngle; src: string; score?: number; note?: string }) => OralPhoto
  updatePhoto: (photoId: string, patch: Partial<Pick<OralPhoto, 'score' | 'note'>>) => void
  removePhoto: (photoId: string) => void
  addObservation: (input: {
    petId: string
    date: string
    symptoms: string[]
    severity: Observation['severity']
    memo?: string
  }) => Observation
  removeObservation: (observationId: string) => void
  addTreatment: (input: {
    petId: string
    date: string
    type: TreatmentType
    clinic: string
    vet?: string
    memo?: string
    nextDate?: string
  }) => Treatment
  removeTreatment: (treatmentId: string) => void
  setTrainingStep: (petId: string, stepId: number, done: boolean) => void
  addHealth: (input: Omit<HealthEntry, 'id' | 'createdAt'>) => void
  removeHealth: (entryId: string) => void
  setCareCheck: (petId: string, itemId: string, done: boolean) => void
  updateSettings: (patch: Partial<Settings>) => void
  setGuardian: (name: string) => void
  resetAll: () => void
  loadDemo: () => void
  restore: (state: AppState) => void
}

interface AppContextValue {
  state: AppState
  /** True once the client has booted and the local store is ready to render. */
  ready: boolean
  demo: boolean
  actions: AppActions
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => createEmptyState())
  const [ready, setReady] = useState(false)

  const [demo, setDemo] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    loadState<AppState>()
      .then((saved) => {
        if (saved) dispatch({ type: 'replace', state: saved })
        setReady(true)
        void navigator.storage?.persist?.()
      })
      .catch(() => { setLoadFailed(true); setReady(true) })
  }, [])

  // 체험 모드와 읽기 실패 상태에서는 저장하지 않아 실제 기록을 보호합니다.
  useEffect(() => {
    if (!ready || demo) return
    if (loadFailed) {
      toast.error(tr("저장소를 열 수 없어 변경 내용이 저장되지 않아요"))
      return
    }
    saveState(state).catch(() => toast.error(tr("저장에 실패했어요. 저장 공간을 확인해 주세요.")))
  }, [state, ready, demo, loadFailed])

  const actions = useMemo<AppActions>(
    () => ({
      setActivePet: (petId) => dispatch({ type: 'setActivePet', petId }),

      addPet: (input) => {
        const pet: Pet = {
          ...input,
          id: uid('pet'),
          createdAt: dateKey(new Date()),
        }
        dispatch({ type: 'addPet', pet })
        return pet
      },

      updatePet: (petId, patch) => dispatch({ type: 'updatePet', petId, patch }),
      removePet: (petId) => dispatch({ type: 'removePet', petId }),

      logBrushing: (input) => {
        const now = new Date()
        const log: BrushLog = {
          id: uid('brush'),
          petId: input.petId,
          date: input.date ?? dateKey(now),
          completedAt: now.toISOString(),
          durationSec: Math.max(1, Math.round(input.durationSec)),
          method: input.method,
          mood: input.mood,
          memo: input.memo?.trim() || undefined,
        }
        dispatch({ type: 'addBrush', log })
        return log
      },

      addPhoto: (input) => {
        const now = new Date()
        const photo: OralPhoto = {
          id: uid('photo'),
          petId: input.petId,
          date: dateKey(now),
          createdAt: now.toISOString(),
          angle: input.angle,
          src: input.src,
          score: input.score,
          note: input.note?.trim() || undefined,
        }
        dispatch({ type: 'addPhoto', photo })
        return photo
      },

      updatePhoto: (photoId, patch) => dispatch({ type: 'updatePhoto', photoId, patch }),
      removePhoto: (photoId) => dispatch({ type: 'removePhoto', photoId }),

      addObservation: (input) => {
        const observation: Observation = {
          id: uid('obs'),
          petId: input.petId,
          date: input.date,
          symptoms: input.symptoms,
          severity: input.severity,
          memo: input.memo?.trim() || undefined,
        }
        dispatch({ type: 'addObservation', observation })
        return observation
      },

      removeObservation: (observationId) => dispatch({ type: 'removeObservation', observationId }),

      addTreatment: (input) => {
        const treatment: Treatment = {
          id: uid('treat'),
          petId: input.petId,
          date: input.date,
          type: input.type,
          clinic: input.clinic.trim(),
          vet: input.vet?.trim() || undefined,
          memo: input.memo?.trim() || undefined,
          nextDate: input.nextDate || undefined,
        }
        dispatch({ type: 'addTreatment', treatment })
        return treatment
      },

      removeTreatment: (treatmentId) => dispatch({ type: 'removeTreatment', treatmentId }),

      setTrainingStep: (petId, stepId, done) =>
        dispatch({ type: 'setTrainingStep', petId, stepId, done, date: dateKey(new Date()) }),

      addHealth: (input) =>
        dispatch({
          type: 'addHealth',
          entry: { ...input, memo: input.memo?.trim() || undefined, id: uid('health'), createdAt: new Date().toISOString() },
        }),
      removeHealth: (entryId) => dispatch({ type: 'removeHealth', entryId }),
      setCareCheck: (petId, itemId, done) =>
        dispatch({ type: 'setCareCheck', petId, itemId, done, date: dateKey(new Date()) }),

      updateSettings: (patch) => dispatch({ type: 'updateSettings', patch }),
      setGuardian: (name) => dispatch({ type: 'setGuardian', name }),
      resetAll: () => dispatch({ type: 'resetAll' }),
      loadDemo: () => { setDemo(true); dispatch({ type: 'loadDemo' }) },
      restore: (next) => dispatch({ type: 'replace', state: next }),
    }),
    [],
  )

  const value = useMemo(() => ({ state, ready, demo, actions }), [state, ready, demo, actions])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}

export { DEFAULT_SETTINGS }
export type { AppState }
