'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { datetimeFrom, nowTimeKey, pad2, toDateKey } from './date'
import { createDemoData } from './demo'
import { createId } from './id'
import { PROGRAM_STEP_IDS } from './program'
import { getActivePet, getActivePetId, getActivePetKey, GUEST_KEY } from './selectors'
import { unlockAudio } from './sound'
import { clearLegacyData, createDefaultData, loadStoredData, saveStoredData } from './storage'
import type {
  AppData,
  AppSettings,
  BrushSession,
  BrushSessionInput,
  HealthRecord,
  Pet,
  PetInput,
  RecordInput,
  SmilePhoto,
  SmilePhotoInput,
} from './types'

interface ToastState {
  id: number
  message: string
}

interface PawsmileContextValue {
  /** 화면에 보여 줄 데이터. 예시 체험 중에는 예시, 평소에는 실제 기록 */
  data: AppData
  /** 기기에 저장되는 실제 기록. 백업·알림은 항상 이 값을 쓴다. */
  savedData: AppData
  demoMode: boolean
  startDemo: () => void
  endDemo: () => void
  hydrated: boolean
  activePet: Pet | null
  activePetId: string | null
  activePetKey: string
  toast: ToastState | null
  notify: (message: string) => void
  completeOnboarding: (photo: string | null) => void
  setHeroPhoto: (photo: string | null) => void
  setCaregiverName: (name: string) => void
  setCaregiverPhoto: (photo: string | null) => void
  addPet: (input: PetInput) => Pet
  updatePet: (id: string, input: PetInput) => void
  deletePet: (id: string) => void
  setActivePet: (id: string | null) => void
  addBrushSession: (input: BrushSessionInput) => BrushSession
  deleteBrushSession: (id: string) => void
  addRecord: (input: RecordInput) => HealthRecord
  updateRecord: (id: string, input: RecordInput) => void
  deleteRecord: (id: string) => void
  addSmilePhoto: (input: SmilePhotoInput) => SmilePhoto
  deleteSmilePhoto: (id: string) => void
  toggleProgramStep: (stepId: string) => void
  updateSettings: (patch: Partial<AppSettings>) => void
  replaceAllData: (next: AppData) => void
  resetAllData: () => void
}

const PawsmileContext = createContext<PawsmileContextValue | null>(null)

export function PawsmileProvider({ children }: { children: ReactNode }) {
  const [savedData, setSavedData] = useState<AppData>(() => createDefaultData())
  // 예시 체험은 메모리에만 있는 별도 상태라서 실제 기록과 섞이거나 저장되지 않는다.
  const [demoData, setDemoData] = useState<AppData | null>(null)
  const demoMode = demoData !== null
  const data = demoData ?? savedData
  const [hydrated, setHydrated] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimer = useRef<number | null>(null)
  const storageBlocked = useRef(false)
  const loadedData = useRef<AppData | null>(null)

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }, [])

  useEffect(() => {
    let cancelled = false
    void loadStoredData().then(({ data: loaded, status }) => {
      if (cancelled) return
      storageBlocked.current = status === 'recovered'
      loadedData.current = loaded
      setSavedData(loaded)
      setHydrated(true)
      if (storageBlocked.current) notify('저장소를 읽지 못했어요. 기록 보호를 위해 자동 저장을 중지했어요.')
    })
    return () => {
      cancelled = true
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [notify])

  useEffect(() => {
    if (!hydrated) return
    if (storageBlocked.current) {
      // 불러온 직후가 아니라 새로 기록한 경우에는 '저장했어요' 대신 저장되지 않았다고 알린다.
      if (loadedData.current !== savedData) notify('저장소를 읽지 못해 이 기록은 저장되지 않았어요. 설정에서 백업을 가져와 주세요.')
      return
    }
    let cancelled = false
    void saveStoredData(savedData).then(ok => {
      if (cancelled || ok) return
      notify('기기에 기록을 저장하지 못했어요. 백업 후 저장 공간을 확인해 주세요.')
    })
    return () => { cancelled = true }
  }, [savedData, hydrated, notify])

  useEffect(() => {
    const unlock = () => {
      void unlockAudio()
    }
    window.addEventListener('pointerdown', unlock, { once: true, passive: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  const setData = useCallback(
    (update: (current: AppData) => AppData) => {
      if (demoMode) setDemoData((current) => (current ? update(current) : current))
      else setSavedData(update)
    },
    [demoMode],
  )

  const startDemo = useCallback(() => setDemoData(createDemoData()), [])
  const endDemo = useCallback(() => setDemoData(null), [])

  const completeOnboarding = useCallback((photo: string | null) => {
    setData((current) => ({
      ...current,
      onboardedAt: new Date().toISOString(),
      heroPhoto: photo,
    }))
  }, [setData])

  const setHeroPhoto = useCallback((photo: string | null) => {
    setData((current) => ({ ...current, heroPhoto: photo }))
  }, [setData])

  const setCaregiverName = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, 24)
    setData((current) => ({ ...current, caregiverName: trimmed }))
  }, [setData])

  const setCaregiverPhoto = useCallback((photo: string | null) => {
    setData((current) => ({ ...current, caregiverPhoto: photo }))
  }, [setData])

  const addPet = useCallback((input: PetInput): Pet => {
    const now = new Date().toISOString()
    const pet: Pet = {
      id: createId('pet'),
      name: input.name.trim().slice(0, 24),
      breed: input.breed.trim().slice(0, 40),
      gender: input.gender,
      birthDate: input.birthDate,
      weightKg: input.weightKg,
      size: input.size,
      neutered: input.neutered,
      photo: input.photo,
      createdAt: now,
      updatedAt: now,
    }
    setData((current) => {
      // 등록 전에 남긴 양치·관찰·사진은 처음 등록한 아이의 기록으로 이어진다.
      const first = current.pets.length === 0
      const adopt = <T extends { petId: string | null }>(items: T[]): T[] =>
        first ? items.map((item) => (item.petId === null ? { ...item, petId: pet.id } : item)) : items
      const programProgress = { ...current.programProgress }
      if (first && programProgress[GUEST_KEY]) {
        programProgress[pet.id] = programProgress[GUEST_KEY]
        delete programProgress[GUEST_KEY]
      }
      return {
        ...current,
        pets: [...current.pets, pet],
        brushSessions: adopt(current.brushSessions),
        records: adopt(current.records),
        smilePhotos: adopt(current.smilePhotos),
        programProgress,
        activePetId: pet.id,
        // 첫 아이가 이어받았거나 등록하며 지웠으므로 더는 필요 없다.
        heroPhoto: first ? null : current.heroPhoto,
      }
    })
    return pet
  }, [setData])

  const updatePet = useCallback((id: string, input: PetInput) => {
    const now = new Date().toISOString()
    setData((current) => ({
      ...current,
      pets: current.pets.map((pet) =>
        pet.id === id
          ? {
              ...pet,
              name: input.name.trim().slice(0, 24),
              breed: input.breed.trim().slice(0, 40),
              gender: input.gender,
              birthDate: input.birthDate,
              weightKg: input.weightKg,
              size: input.size,
              neutered: input.neutered,
              photo: input.photo,
              updatedAt: now,
            }
          : pet,
      ),
    }))
  }, [setData])

  const deletePet = useCallback((id: string) => {
    setData((current) => {
      const pets = current.pets.filter((pet) => pet.id !== id)
      const programProgress = { ...current.programProgress }
      delete programProgress[id]
      const activePetId =
        current.activePetId === id ? (pets[0]?.id ?? null) : current.activePetId
      return {
        ...current,
        pets,
        activePetId,
        brushSessions: current.brushSessions.filter((session) => session.petId !== id),
        records: current.records.filter((record) => record.petId !== id),
        smilePhotos: current.smilePhotos.filter((photo) => photo.petId !== id),
        programProgress,
      }
    })
  }, [setData])

  const setActivePet = useCallback((id: string | null) => {
    setData((current) => {
      if (id !== null && !current.pets.some((pet) => pet.id === id)) return current
      return { ...current, activePetId: id }
    })
  }, [setData])

  const addBrushSession = useCallback(
    (input: BrushSessionInput): BrushSession => {
      const now = new Date()
      const petId = getActivePetId(data)
      const completedAt =
        input.completedAt ??
        (input.date && input.time ? datetimeFrom(input.date, input.time) : now)
      const startedAt =
        input.startedAt ?? new Date(completedAt.getTime() - Math.max(0, input.durationSec) * 1000)
      const date = input.date ?? toDateKey(completedAt)
      const time =
        input.time ?? `${pad2(completedAt.getHours())}:${pad2(completedAt.getMinutes())}`
      const session: BrushSession = {
        id: createId('brush'),
        petId,
        date,
        time,
        startedAt: startedAt.toISOString(),
        completedAt: completedAt.toISOString(),
        durationSec: Math.max(0, Math.round(input.durationSec)),
        manual: input.manual === true,
      }
      setData((current) => ({ ...current, brushSessions: [...current.brushSessions, session] }))
      return session
    },
    [data, setData],
  )

  const deleteBrushSession = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      brushSessions: current.brushSessions.filter((session) => session.id !== id),
    }))
  }, [setData])

  const addRecord = useCallback(
    (input: RecordInput): HealthRecord => {
      const petId = getActivePetId(data)
      const record: HealthRecord = {
        id: createId('rec'),
        petId,
        date: input.date,
        time: input.time || nowTimeKey(),
        type: input.type,
        value: input.value.trim().slice(0, 80),
        detail: input.detail.trim().slice(0, 2000),
        createdAt: new Date().toISOString(),
      }
      setData((current) => ({ ...current, records: [...current.records, record] }))
      return record
    },
    [data, setData],
  )

  const updateRecord = useCallback((id: string, input: RecordInput) => {
    setData((current) => ({
      ...current,
      records: current.records.map((record) =>
        record.id === id
          ? {
              ...record,
              ...input,
              value: input.value.trim().slice(0, 80),
              detail: input.detail.trim().slice(0, 2000),
            }
          : record,
      ),
    }))
  }, [setData])

  const deleteRecord = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      records: current.records.filter((record) => record.id !== id),
    }))
  }, [setData])

  const addSmilePhoto = useCallback(
    (input: SmilePhotoInput): SmilePhoto => {
      const now = new Date()
      const petId = getActivePetId(data)
      const photo: SmilePhoto = {
        id: createId('smile'),
        petId,
        date: input.date ?? toDateKey(now),
        time: input.time ?? `${pad2(now.getHours())}:${pad2(now.getMinutes())}`,
        angle: input.angle,
        dataUrl: input.dataUrl,
        note: (input.note ?? '').trim().slice(0, 300),
        createdAt: now.toISOString(),
      }
      setData((current) => ({ ...current, smilePhotos: [...current.smilePhotos, photo] }))
      return photo
    },
    [data, setData],
  )

  const deleteSmilePhoto = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      smilePhotos: current.smilePhotos.filter((photo) => photo.id !== id),
    }))
  }, [setData])

  const toggleProgramStep = useCallback((stepId: string) => {
    if (!PROGRAM_STEP_IDS.includes(stepId)) return
    setData((current) => {
      const key = getActivePetKey(current)
      const previous = current.programProgress[key] ?? []
      const next = previous.includes(stepId)
        ? previous.filter((item) => item !== stepId)
        : [...previous, stepId]
      const programProgress = { ...current.programProgress }
      if (next.length === 0) {
        delete programProgress[key]
      } else {
        programProgress[key] = PROGRAM_STEP_IDS.filter((id) => next.includes(id))
      }
      return { ...current, programProgress }
    })
  }, [setData])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((current) => ({ ...current, settings: { ...current.settings, ...patch } }))
  }, [setData])

  const replaceAllData = useCallback((next: AppData) => {
    // 사용자가 확인하고 교체한 데이터이므로 읽기 오류로 멈춘 자동 저장을 다시 켠다.
    storageBlocked.current = false
    setDemoData(null)
    setSavedData(next)
  }, [])

  const resetAllData = useCallback(() => {
    storageBlocked.current = false
    clearLegacyData()
    setDemoData(null)
    setSavedData(createDefaultData())
  }, [])

  const activePet = useMemo(() => getActivePet(data), [data])
  const activePetId = activePet?.id ?? null
  const activePetKey = activePetId ?? 'guest'

  const value = useMemo<PawsmileContextValue>(
    () => ({
      data,
      savedData,
      demoMode,
      startDemo,
      endDemo,
      hydrated,
      activePet,
      activePetId,
      activePetKey,
      toast,
      notify,
      completeOnboarding,
      setHeroPhoto,
      setCaregiverName,
      setCaregiverPhoto,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      addBrushSession,
      deleteBrushSession,
      addRecord,
      updateRecord,
      deleteRecord,
      addSmilePhoto,
      deleteSmilePhoto,
      toggleProgramStep,
      updateSettings,
      replaceAllData,
      resetAllData,
    }),
    [
      data,
      savedData,
      demoMode,
      startDemo,
      endDemo,
      hydrated,
      activePet,
      activePetId,
      activePetKey,
      toast,
      notify,
      completeOnboarding,
      setHeroPhoto,
      setCaregiverName,
      setCaregiverPhoto,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      addBrushSession,
      deleteBrushSession,
      addRecord,
      updateRecord,
      deleteRecord,
      addSmilePhoto,
      deleteSmilePhoto,
      toggleProgramStep,
      updateSettings,
      replaceAllData,
      resetAllData,
    ],
  )

  return <PawsmileContext.Provider value={value}>{children}</PawsmileContext.Provider>
}

export function usePawsmile(): PawsmileContextValue {
  const context = useContext(PawsmileContext)
  if (!context) throw new Error('usePawsmile must be used within PawsmileProvider')
  return context
}
