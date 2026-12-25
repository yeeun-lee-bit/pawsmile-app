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
import { createId } from './id'
import { PROGRAM_STEP_IDS } from './program'
import { getActivePet, getActivePetId, getActivePetKey } from './selectors'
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
  data: AppData
  hydrated: boolean
  activePet: Pet | null
  activePetId: string | null
  activePetKey: string
  toast: ToastState | null
  notify: (message: string) => void
  completeOnboarding: (photo: string | null) => void
  setCaregiverName: (name: string) => void
  addPet: (input: PetInput) => Pet
  updatePet: (id: string, input: PetInput) => void
  deletePet: (id: string) => void
  setActivePet: (id: string | null) => void
  addBrushSession: (input: BrushSessionInput) => BrushSession
  deleteBrushSession: (id: string) => void
  addRecord: (input: RecordInput) => HealthRecord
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
  const [data, setData] = useState<AppData>(() => createDefaultData())
  const [hydrated, setHydrated] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimer = useRef<number | null>(null)
  const quotaNotified = useRef(false)
  const storageBlocked = useRef(false)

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
      setData(loaded)
      setHydrated(true)
      if (storageBlocked.current) notify('저장소를 읽지 못했어요. 기록 보호를 위해 자동 저장을 중지했어요.')
    })
    return () => {
      cancelled = true
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [notify])

  useEffect(() => {
    if (!hydrated || storageBlocked.current) return
    let cancelled = false
    void saveStoredData(data).then(ok => {
      if (cancelled) return
      if (!ok && !quotaNotified.current) {
        quotaNotified.current = true
        notify('기기에 기록을 저장하지 못했어요. 백업 후 저장 공간을 확인해 주세요.')
      }
      if (ok) quotaNotified.current = false
    })
    return () => { cancelled = true }
  }, [data, hydrated, notify])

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

  const completeOnboarding = useCallback((photo: string | null) => {
    setData((current) => ({
      ...current,
      onboardedAt: new Date().toISOString(),
      heroPhoto: photo,
    }))
  }, [])

  const setCaregiverName = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, 24)
    setData((current) => ({ ...current, caregiverName: trimmed }))
  }, [])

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
      const usesHeroPhoto =
        pet.photo?.kind === 'image' && current.heroPhoto === pet.photo.dataUrl
      return {
        ...current,
        pets: [...current.pets, pet],
        activePetId: pet.id,
        heroPhoto: usesHeroPhoto ? null : current.heroPhoto,
      }
    })
    return pet
  }, [])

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
  }, [])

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
  }, [])

  const setActivePet = useCallback((id: string | null) => {
    setData((current) => {
      if (id !== null && !current.pets.some((pet) => pet.id === id)) return current
      return { ...current, activePetId: id }
    })
  }, [])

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
    [data],
  )

  const deleteBrushSession = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      brushSessions: current.brushSessions.filter((session) => session.id !== id),
    }))
  }, [])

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
    [data],
  )

  const deleteRecord = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      records: current.records.filter((record) => record.id !== id),
    }))
  }, [])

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
    [data],
  )

  const deleteSmilePhoto = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      smilePhotos: current.smilePhotos.filter((photo) => photo.id !== id),
    }))
  }, [])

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
  }, [])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((current) => ({ ...current, settings: { ...current.settings, ...patch } }))
  }, [])

  const replaceAllData = useCallback((next: AppData) => {
    // 사용자가 확인하고 교체한 데이터이므로 읽기 오류로 멈춘 자동 저장을 다시 켠다.
    storageBlocked.current = false
    setData(next)
  }, [])

  const resetAllData = useCallback(() => {
    storageBlocked.current = false
    clearLegacyData()
    setData(createDefaultData())
    quotaNotified.current = false
  }, [])

  const activePet = useMemo(() => getActivePet(data), [data])
  const activePetId = activePet?.id ?? null
  const activePetKey = activePetId ?? 'guest'

  const value = useMemo<PawsmileContextValue>(
    () => ({
      data,
      hydrated,
      activePet,
      activePetId,
      activePetKey,
      toast,
      notify,
      completeOnboarding,
      setCaregiverName,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      addBrushSession,
      deleteBrushSession,
      addRecord,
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
      hydrated,
      activePet,
      activePetId,
      activePetKey,
      toast,
      notify,
      completeOnboarding,
      setCaregiverName,
      addPet,
      updatePet,
      deletePet,
      setActivePet,
      addBrushSession,
      deleteBrushSession,
      addRecord,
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
