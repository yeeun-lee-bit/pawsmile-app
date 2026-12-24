import type { AppState } from './types'

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown) => typeof v === 'string'
const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const day = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const image = (v: unknown) => typeof v === 'string' && /^(data:image\/|\/images\/)/.test(v)
const every = (v: unknown, check: (item: Obj) => boolean) =>
  Array.isArray(v) && v.every((item) => isObj(item) && check(item))

/** 화면이 읽는 필드가 모두 있는지 확인합니다. 손상된 백업이 저장되면 앱이 계속 오류가 나기 때문입니다. */
export function isAppState(value: unknown): value is AppState {
  if (!isObj(value) || !isObj(value.settings)) return false
  const s = value.settings
  return (
    str(value.guardianName) &&
    (value.activePetId === null || str(value.activePetId)) &&
    ['brushingReminder', 'photoReminder', 'vetReminder', 'weeklyReport', 'marketing'].every(
      (key) => typeof s[key] === 'boolean',
    ) &&
    str(s.brushingTime) &&
    every(value.pets, (p) =>
      str(p.id) && str(p.name) && str(p.breed) && day(p.birthDate) && image(p.avatar) &&
      Array.isArray(p.concerns)) &&
    every(value.brushing, (l) =>
      str(l.id) && str(l.petId) && day(l.date) && str(l.completedAt) && num(l.durationSec) &&
      str(l.method) && num(l.mood)) &&
    every(value.photos, (p) =>
      str(p.id) && str(p.petId) && day(p.date) && str(p.createdAt) && str(p.angle) && image(p.src)) &&
    every(value.observations, (o) =>
      str(o.id) && str(o.petId) && day(o.date) && Array.isArray(o.symptoms)) &&
    every(value.treatments, (t) =>
      str(t.id) && str(t.petId) && day(t.date) && str(t.type) && str(t.clinic)) &&
    every(value.training, (t) => str(t.petId) && num(t.stepId))
  )
}
