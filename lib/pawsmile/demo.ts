import { addDays, datetimeFrom, todayKey } from './date'
import { defaultSettings } from './storage'
import type { AppData, HealthRecord } from './types'

const DAYS_AGO = [0, 1, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 19, 20, 22, 23, 24, 26, 27, 30, 31, 34, 36, 39, 41, 45, 48, 52, 57, 63, 70, 78]

/** 등록 없이 둘러보기 위한 예시. 메모리에만 있고 저장소에는 쓰지 않는다. */
export function createDemoData(): AppData {
  const today = todayKey()
  const day = (ago: number) => addDays(today, -ago)
  const iso = (ago: number, time: string) => datetimeFrom(day(ago), time).toISOString()
  const petId = 'demo_pet'
  const record = (index: number, ago: number, type: HealthRecord['type'], value: string, detail = ''): HealthRecord => ({
    id: `demo_rec_${index}`, petId, date: day(ago), time: '20:40', type, value, detail, createdAt: iso(ago, '20:40'),
  })
  return {
    version: 1,
    onboardedAt: iso(80, '09:00'),
    heroPhoto: null,
    caregiverName: '',
    caregiverPhoto: null,
    pets: [{
      id: petId, name: '보리(예시)', breed: '말티즈', gender: 'male', birthDate: day(1700), weightKg: 4.2, size: 'small', neutered: 'yes',
      photo: { kind: 'character', color: 'oat' }, createdAt: iso(80, '09:00'), updatedAt: iso(80, '09:00'),
    }],
    activePetId: petId,
    brushSessions: DAYS_AGO.slice(1).map((ago) => ({
      id: `demo_brush_${ago}`, petId, date: day(ago), time: '20:30', startedAt: iso(ago, '20:28'), completedAt: iso(ago, '20:30'), durationSec: 120, manual: false,
    })),
    records: [
      record(1, 60, 'weight', '4.1'), record(2, 30, 'weight', '4.2'), record(3, 4, 'weight', '4.2'),
      record(4, 1, 'gum', 'healthy'), record(5, 1, 'breath', 'mild'), record(6, 21, 'vet', '예시 동물병원', '정기 검진'),
      record(7, 2, 'note', '', '산책 후 물을 잘 마셨어요.'),
    ],
    smilePhotos: [],
    programProgress: { [petId]: ['p1', 'p2', 'p3'] },
    settings: { ...defaultSettings(), brushTime: '20:30' },
  }
}
