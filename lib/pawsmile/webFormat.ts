import { pad2 } from './date'
import type { AppData, BrushSession, HealthRecord, Pet, SmilePhoto, WebExtras } from './types'

/**
 * PAWSMILE 웹(pawsmile-web, 이전 dentipet)과 주고받는 백업 형식.
 *   { app: 'PAWSMILE', version: 1, exportedAt, state }
 * - state는 웹의 AppState 모양이라 웹에서 그대로 복원된다.
 * - 웹에 없는 앱 정보는 각 항목의 `_app`과 state.appOnly에 넣는다. 웹은 모르는 값을 지우지 않고
 *   그대로 저장·내보내므로 앱 → 웹 → 앱으로 옮겨도 남는다.
 * - 앱에 없는 웹 정보(양치 기분·도구, 사진 점수, 다음 진료일 등)는 AppData.web에 보관했다가 되돌려 준다.
 */
type Obj = Record<string, unknown>
const isObj = (value: unknown): value is Obj => typeof value === 'object' && value !== null && !Array.isArray(value)
const list = (value: unknown): Obj[] => (Array.isArray(value) ? value.filter(isObj) : [])
const str = (value: unknown): string => (typeof value === 'string' ? value : '')
const id = (item: Obj): string => str(item.id)
const omit = (item: Obj, keys: string[]): Obj => Object.fromEntries(Object.entries(item).filter(([key, value]) => !keys.includes(key) && value !== undefined))

const DEFAULT_GUARDIAN = '보호자'
const SYMPTOM_LABEL: Record<string, string> = {
  'bad-breath': '입냄새', tartar: '치석·변색', gums: '잇몸 붉어짐·출혈', drool: '침 흘림', eating: '식사 불편', none: '특이사항 없음',
}
const TREATMENT_LABEL: Record<string, string> = { checkup: '검진', scaling: '스케일링', consult: '상담', vaccine: '예방접종', other: '진료' }
const HEALTH_LABEL: Record<string, string> = { bcs: '체형 점수', meal: '식사', water: '물', walk: '산책' }

/** 앱 관찰 기록 중 웹의 관찰(증상 기록)로 옮길 수 있는 값 */
const TO_WEB: Partial<Record<HealthRecord['type'], { symptom: string; severity: Record<string, 'low' | 'mid' | 'high'> }>> = {
  breath: { symptom: 'bad-breath', severity: { mild: 'low', strong: 'high' } },
  tartar: { symptom: 'tartar', severity: { mild: 'low', obvious: 'high' } },
  gum: { symptom: 'gums', severity: { mild: 'low', concern: 'high' } },
}

const AVATAR_COLORS: Record<string, [string, string, string]> = {
  oat: ['#F0E5D3', '#E6CFAE', '#C7A477'], sage: ['#E3ECDF', '#C6D7BF', '#94AE8E'], apricot: ['#F8E5D5', '#F0C6A1', '#D29A6D'],
  milk: ['#EFEAE2', '#E2D8CA', '#BFB19F'], cocoa: ['#E9DFD3', '#BD9878', '#8C6A50'],
}
function characterAvatar(color = 'oat'): string {
  const [bg, head, ear] = AVATAR_COLORS[color] ?? AVATAR_COLORS.oat
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${bg}"/><ellipse cx="24" cy="53" rx="15" ry="26" fill="${ear}" transform="rotate(-18 24 53)"/><ellipse cx="96" cy="53" rx="15" ry="26" fill="${ear}" transform="rotate(18 96 53)"/><ellipse cx="60" cy="62" rx="36" ry="33" fill="${head}"/><ellipse cx="60" cy="79" rx="21" ry="15" fill="#FCF5EA"/><circle cx="46" cy="61" r="4.6" fill="#3B2F26"/><circle cx="74" cy="61" r="4.6" fill="#3B2F26"/><ellipse cx="60" cy="71.5" rx="6.4" ry="4.6" fill="#3B2F26"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export function isWebState(value: unknown): value is Obj {
  return isObj(value) && isObj(value.settings) && ['pets', 'brushing', 'photos', 'observations', 'treatments'].every((key) => Array.isArray(value[key]))
}

// ---- 앱 → 웹 --------------------------------------------------------------

export function toWebState(data: AppData): Obj {
  const web = data.web ?? {}
  const appRecords: HealthRecord[] = []
  const observations: Obj[] = []
  const treatments: Obj[] = []
  const health: Obj[] = []

  for (const record of data.records) {
    const extra = web.items?.[record.id]
    const base = { id: record.id, petId: record.petId, date: record.date }
    const _app = omit(record as unknown as Obj, ['id', 'petId', 'date'])
    const map = TO_WEB[record.type]
    const severity = map?.severity[record.value]
    if (record.petId === null) appRecords.push(record)
    else if (extra && 'kind' in extra) health.push({ ...base, ...extra, _app })
    else if (extra && 'symptoms' in extra) observations.push({ ...base, ...extra, _app })
    else if (record.type === 'vet') {
      treatments.push({ ...base, type: 'other', clinic: record.value || '동물병원', memo: record.detail || undefined, ...extra, _app })
    } else if (map && severity) {
      observations.push({ ...base, symptoms: [map.symptom], severity, memo: record.detail || undefined, _app })
    } else appRecords.push(record)
  }

  const rest = web.rest ?? {}
  return {
    ...rest,
    guardianName: data.caregiverName || DEFAULT_GUARDIAN,
    activePetId: data.activePetId,
    pets: data.pets.map((pet) => ({
      concerns: [],
      ...web.items?.[pet.id],
      id: pet.id,
      name: pet.name,
      breed: pet.breed,
      // 웹은 생일이 반드시 있어야 열리므로, 모를 때는 등록일을 넣고 _app에 표시해 둔다.
      birthDate: pet.birthDate || pet.createdAt.slice(0, 10),
      weightKg: pet.weightKg ?? undefined,
      sex: pet.gender || 'female',
      avatar: pet.photo?.kind === 'image' ? pet.photo.dataUrl : characterAvatar(pet.photo?.color),
      createdAt: pet.createdAt.slice(0, 10),
      _app: {
        character: pet.photo?.kind === 'character' ? pet.photo.color : null,
        noPhoto: pet.photo === null,
        noBirth: !pet.birthDate, noGender: !pet.gender,
        size: pet.size, neutered: pet.neutered, createdAt: pet.createdAt, updatedAt: pet.updatedAt,
      },
    })),
    brushing: data.brushSessions.filter((item) => item.petId !== null).map((item) => ({
      method: 'brush', mood: 3,
      ...web.items?.[item.id],
      id: item.id, petId: item.petId, date: item.date, completedAt: item.completedAt, durationSec: item.durationSec,
      _app: { time: item.time, startedAt: item.startedAt, manual: item.manual },
    })),
    photos: data.smilePhotos.filter((item) => item.petId !== null).map((item) => ({
      ...web.items?.[item.id],
      id: item.id, petId: item.petId, date: item.date, createdAt: item.createdAt,
      angle: item.angle === 'gum' ? 'full' : item.angle, src: item.dataUrl, note: item.note || undefined,
      _app: { time: item.time, angle: item.angle },
    })),
    observations,
    treatments,
    ...(health.length || rest.health ? { health } : {}),
    training: Array.isArray(rest.training) ? rest.training : [],
    settings: {
      brushingReminder: data.settings.notificationsEnabled, photoReminder: false, vetReminder: false, weeklyReport: false, marketing: false,
      ...web.settings,
      brushingTime: data.settings.brushTime,
    },
    appOnly: {
      onboardedAt: data.onboardedAt, heroPhoto: data.heroPhoto, caregiverPhoto: data.caregiverPhoto, noGuardian: !data.caregiverName,
      records: appRecords,
      brushSessions: data.brushSessions.filter((item) => item.petId === null),
      smilePhotos: data.smilePhotos.filter((item) => item.petId === null),
      programProgress: data.programProgress, settings: data.settings,
    },
  }
}

// ---- 웹 → 앱 --------------------------------------------------------------

function localTime(iso: unknown): string {
  const date = new Date(str(iso))
  return Number.isNaN(date.getTime()) ? '12:00' : `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

/** 웹 상태를 앱 저장 형식의 원본으로 바꾼다. 값 검사는 normalizeData가 맡는다. */
export function fromWebState(state: Obj): Obj {
  const only = isObj(state.appOnly) ? state.appOnly : {}
  const items: NonNullable<WebExtras['items']> = {}
  const keep = (item: Obj, known: string[]) => {
    const extra = omit(item, ['id', 'petId', 'date', '_app', ...known])
    if (Object.keys(extra).length > 0) items[id(item)] = extra
  }
  const pets: Partial<Pet>[] = list(state.pets).map((item) => {
    const app = isObj(item._app) ? item._app : {}
    const avatar = str(item.avatar)
    const concerns = Array.isArray(item.concerns) && item.concerns.length > 0 ? { concerns: item.concerns } : {}
    keep({ ...omit(item, ['concerns']), ...concerns }, ['name', 'breed', 'birthDate', 'weightKg', 'sex', 'avatar', 'createdAt'])
    const created = str(item.createdAt).slice(0, 10)
    const sameDay = str(app.createdAt).slice(0, 10) === created
    return {
      id: id(item), name: str(item.name), breed: str(item.breed),
      birthDate: app.noBirth === true && str(item.birthDate) === created ? '' : str(item.birthDate),
      weightKg: typeof item.weightKg === 'number' ? item.weightKg : null,
      gender: app.noGender === true && item.sex === 'female' ? '' : (str(item.sex) as Pet['gender']),
      size: str(app.size) as Pet['size'], neutered: str(app.neutered) as Pet['neutered'],
      photo: /^data:image\/(png|jpe?g|webp);/i.test(avatar)
        ? { kind: 'image', dataUrl: avatar }
        : app.noPhoto === true ? null : { kind: 'character', color: (str(app.character) || 'oat') as 'oat' },
      createdAt: sameDay ? str(app.createdAt) : `${created}T00:00:00.000Z`,
      updatedAt: str(app.updatedAt) || `${created}T00:00:00.000Z`,
    }
  })

  const brushSessions: Partial<BrushSession>[] = list(state.brushing).map((item) => {
    const app = isObj(item._app) ? item._app : {}
    const plain = item.method === 'brush' && item.mood === 3 && isObj(item._app)
    keep(plain ? omit(item, ['method', 'mood']) : item, ['completedAt', 'durationSec'])
    const completed = new Date(str(item.completedAt))
    const started = Number.isNaN(completed.getTime()) ? '' : new Date(completed.getTime() - Number(item.durationSec || 0) * 1000).toISOString()
    return {
      id: id(item), petId: str(item.petId), date: str(item.date), time: str(app.time) || localTime(item.completedAt),
      startedAt: str(app.startedAt) || started, completedAt: str(item.completedAt), durationSec: Number(item.durationSec) || 0, manual: app.manual === true,
    }
  })

  const smilePhotos: Partial<SmilePhoto>[] = list(state.photos).map((item) => {
    const app = isObj(item._app) ? item._app : {}
    keep(item, ['createdAt', 'angle', 'src', 'note'])
    const angle = item.angle === 'full' ? 'gum' : str(item.angle)
    return {
      id: id(item), petId: str(item.petId), date: str(item.date), time: str(app.time) || localTime(item.createdAt),
      angle: angle as SmilePhoto['angle'], dataUrl: str(item.src), note: str(item.note), createdAt: str(item.createdAt),
    }
  })

  const records: Obj[] = []
  const add = (item: Obj, converted: Obj) => {
    const app = isObj(item._app) ? item._app : null
    records.push({ id: id(item), petId: str(item.petId), date: str(item.date), time: '12:00', createdAt: `${str(item.date)}T03:00:00.000Z`, ...(app ?? converted) })
  }
  for (const item of list(state.observations)) {
    const symptoms = Array.isArray(item.symptoms) ? item.symptoms.map(String) : []
    const high = item.severity === 'high'
    const none = symptoms.length === 0 || (symptoms.length === 1 && symptoms[0] === 'none')
    const only1 = symptoms.length === 1 ? symptoms[0] : ''
    const [type, value] = none ? ['oral', 'good']
      : only1 === 'gums' ? ['gum', high ? 'concern' : 'mild']
        : only1 === 'bad-breath' ? ['breath', high ? 'strong' : 'mild']
          : only1 === 'tartar' ? ['tartar', high ? 'obvious' : 'mild']
            : ['oral', high ? 'concern' : 'neutral']
    const names = none ? '' : symptoms.map((key) => SYMPTOM_LABEL[key] ?? key).join(', ')
    add(item, { type, value, detail: [names, str(item.memo)].filter(Boolean).join(' · ') })
    if (!isObj(item._app)) keep(item, [])
  }
  for (const item of list(state.treatments)) {
    const next = str(item.nextDate)
    const vet = str(item.vet)
    add(item, {
      type: 'vet', value: str(item.clinic),
      detail: [TREATMENT_LABEL[str(item.type)] ?? '진료', vet && `담당 ${vet}`, str(item.memo), next && `다음 예정 ${next}`].filter(Boolean).join(' · '),
    })
    keep(isObj(item._app) && item.type === 'other' ? omit(item, ['type', 'clinic', 'memo']) : item, [])
  }
  for (const item of list(state.health)) {
    const kind = str(item.kind)
    if (kind === 'weight' && typeof item.value === 'number') {
      add(item, { type: 'weight', value: String(item.value), detail: str(item.memo) })
    } else {
      const numbers = [item.value !== undefined && `${item.value}${kind === 'water' ? 'ml' : ''}`, str(item.amount), item.minutes !== undefined && `${item.minutes}분`, item.distanceKm !== undefined && `${item.distanceKm}km`]
      add(item, { type: 'note', value: '', detail: [`${HEALTH_LABEL[kind] ?? '건강 기록'} ${numbers.filter(Boolean).join(', ')}`.trim(), str(item.memo)].filter(Boolean).join(' · ') })
    }
    keep(item, [])
  }

  const settings = isObj(state.settings) ? state.settings : {}
  const appSettings = isObj(only.settings) ? only.settings : {}
  const webSettings = Object.keys(only).length > 0 && !settings.photoReminder && !settings.vetReminder && !settings.weeklyReport && !settings.marketing
    ? {} : omit(settings, ['brushingTime', 'brushingReminder'])
  const rest = omit(state, ['guardianName', 'activePetId', 'pets', 'brushing', 'photos', 'observations', 'treatments', 'health', 'settings', 'appOnly', ...(Array.isArray(state.training) && state.training.length ? [] : ['training'])])
  const web: WebExtras = {
    ...(Object.keys(items).length ? { items } : {}),
    ...(Object.keys(rest).length ? { rest } : {}),
    ...(Object.keys(webSettings).length ? { settings: webSettings } : {}),
  }
  const guardian = str(state.guardianName)
  return {
    version: 1,
    onboardedAt: str(only.onboardedAt) || new Date().toISOString(),
    heroPhoto: only.heroPhoto ?? null,
    caregiverPhoto: only.caregiverPhoto ?? null,
    caregiverName: only.noGuardian === true && guardian === DEFAULT_GUARDIAN ? '' : guardian === DEFAULT_GUARDIAN ? '' : guardian,
    pets,
    activePetId: state.activePetId ?? null,
    brushSessions: [...brushSessions, ...list(only.brushSessions)],
    records: [...records, ...list(only.records).filter((record) => record.petId === null || pets.some((pet) => pet.id === record.petId))],
    smilePhotos: [...smilePhotos, ...list(only.smilePhotos)],
    programProgress: only.programProgress ?? {},
    // 웹은 알림을 실제로 보내지 않으므로, 앱에서 켠 적이 없으면 꺼진 상태로 가져온다.
    settings: { ...appSettings, brushTime: str(settings.brushingTime) || appSettings.brushTime },
    ...(Object.keys(web).length ? { web } : {}),
  }
}
