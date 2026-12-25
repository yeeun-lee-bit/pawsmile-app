'use client'

import { useEffect, useState } from 'react'
import { ToothIcon } from '@/components/pawsmile/Brand'
import { Button } from '@/components/pawsmile/Button'
import { Sheet } from '@/components/pawsmile/Sheet'
import { formatDateWithWeekday, isValidTimeKey, nowTimeKey, todayKey } from '@/lib/pawsmile/date'
import { RECORD_OPTIONS, RECORD_TYPES, RECORD_TYPE_META } from '@/lib/pawsmile/records'
import { getLatestWeight } from '@/lib/pawsmile/selectors'
import { usePawsmile } from '@/lib/pawsmile/store'
import type { HealthRecord, RecordType } from '@/lib/pawsmile/types'
import { cn } from '@/lib/utils'
import { RecordTypeIcon } from './recordIcons'

export type AddType = 'brush' | RecordType

const TYPE_TILES: { type: AddType; label: string }[] = [
  { type: 'brush', label: '양치' },
  ...RECORD_TYPES.map((type) => ({ type, label: RECORD_TYPE_META[type].label })),
]

const OPTION_DOT: Record<string, string> = {
  good: 'bg-garden',
  neutral: 'bg-accent',
  concern: 'bg-clay',
}

const inputClass =
  'w-full rounded-[16px] border border-line bg-card px-4 text-[15px] text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15'

const labelClass = 'mb-1.5 block px-0.5 text-[13px] font-semibold text-foreground'

function TileIcon({ type, className }: { type: AddType; className?: string }) {
  if (type === 'brush') return <ToothIcon className={className} />
  return <RecordTypeIcon type={type} className={className} />
}

export function AddRecordSheet({
  open,
  onClose,
  date,
  initialType,
  editing,
}: {
  open: boolean
  onClose: () => void
  date: string
  initialType?: AddType
  /** 값이 있으면 새 기록 대신 이 기록을 고친다. */
  editing?: HealthRecord | null
}) {
  const { data, activePet, addRecord, updateRecord, addBrushSession, notify } = usePawsmile()
  const [type, setType] = useState<AddType | null>(null)
  const [option, setOption] = useState('')
  const [detail, setDetail] = useState('')
  const [time, setTime] = useState(nowTimeKey())
  const [weight, setWeight] = useState('')
  const [hospital, setHospital] = useState('')
  const [medName, setMedName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setType(initialType ?? null)
    setOption('')
    setDetail('')
    setWeight('')
    setHospital('')
    setMedName('')
    setError('')
    setTime(nowTimeKey())
    if (!editing) return
    setType(editing.type)
    setDetail(editing.detail)
    setTime(editing.time)
    if (RECORD_OPTIONS[editing.type]) setOption(editing.value)
    if (editing.type === 'weight') setWeight(editing.value)
    if (editing.type === 'vet') setHospital(editing.value)
    if (editing.type === 'medication') setMedName(editing.value)
  }, [open, initialType, date, editing])

  const options = type && type !== 'brush' ? RECORD_OPTIONS[type] : undefined
  const meta = type && type !== 'brush' ? RECORD_TYPE_META[type] : null
  const latestWeight = getLatestWeight(data, activePet)
  const typeLabel = type === 'brush' ? '양치' : meta?.label ?? ''

  const chooseType = (next: AddType) => {
    setType(next)
    setOption('')
    setDetail('')
    setWeight('')
    setHospital('')
    setMedName('')
    setError('')
  }

  const handleSave = () => {
    if (!type) return
    const recordTime = isValidTimeKey(time) ? time : nowTimeKey()

    if (type === 'brush') {
      addBrushSession({ date, time: recordTime, durationSec: 0, manual: true })
      notify(date === todayKey() ? '오늘의 양치를 기록했어요.' : '양치 기록을 저장했어요.')
      onClose()
      return
    }

    if (options && !option) {
      setError('오늘의 상태를 하나 선택해 주세요.')
      return
    }

    if (type === 'weight') {
      const value = Number(weight)
      if (!weight || !Number.isFinite(value) || value <= 0 || value > 200) {
        setError('0.1에서 200 사이의 몸무게를 입력해 주세요.')
        return
      }
    }

    if (type === 'vet' && !hospital.trim() && !detail.trim()) {
      setError('방문한 병원이나 방문 이유를 적어 주세요.')
      return
    }

    if (type === 'medication' && !medName.trim()) {
      setError('약 이름을 적어 주세요.')
      return
    }

    if (type === 'note' && !detail.trim()) {
      setError('메모 내용을 적어 주세요.')
      return
    }

    let value = ''
    if (options) value = option
    if (type === 'weight') value = String(Math.round(Number(weight) * 10) / 10)
    if (type === 'vet') value = hospital.trim()
    if (type === 'medication') value = medName.trim()

    if (editing) {
      updateRecord(editing.id, { date: editing.date, time: recordTime, type, value, detail: detail.trim() })
      notify('기록을 수정했어요.')
      onClose()
      return
    }

    addRecord({
      date,
      time: recordTime,
      type,
      value,
      detail: detail.trim(),
    })
    notify(
      options?.find((item) => item.value === option)?.tone === 'concern'
        ? '기록했어요. 걱정되는 변화가 이어지면 수의사와 상담해 주세요.'
        : `${RECORD_TYPE_META[type].label} 기록을 저장했어요.`,
    )
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={type ? `${typeLabel} 기록${editing ? ' 수정' : ''}` : '어떤 기록을 남길까요?'}
      description={
        type === 'brush'
          ? '오늘 양치를 마쳤다면 시간과 함께 남겨 주세요.'
          : type && meta
            ? meta.hint
            : '오늘 본 모습을 있는 그대로 남겨 주세요.'
      }
    >
      {!type ? (
        <div className="grid grid-cols-3 gap-2">
          {TYPE_TILES.map((tile) => (
            <button
              key={tile.type}
              type="button"
              onClick={() => chooseType(tile.type)}
              className="pressable flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-[18px] border border-line bg-card px-2 py-3 text-center hover:bg-muted"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-soft text-primary">
                <TileIcon type={tile.type} className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[13px] font-semibold leading-tight text-foreground">{tile.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <div key={type} className="screen-fade space-y-4">
          <div className="flex items-center gap-3 rounded-[18px] bg-sage-soft/70 px-3.5 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-primary">
              <TileIcon type={type} className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-foreground">{typeLabel}</p>
              <p className="mt-0.5 text-[12px] text-muted-foreground">{formatDateWithWeekday(editing?.date ?? date)}</p>
            </div>
            {!editing ? (
              <button
                type="button"
                onClick={() => {
                  setType(null)
                  setError('')
                }}
                className="pressable flex min-h-11 shrink-0 items-center rounded-full px-3 text-[13px] font-semibold text-primary hover:bg-card/70"
              >
                종류 변경
              </button>
            ) : null}
          </div>

          {type === 'brush' ? (
            <div className="rounded-[18px] border border-line bg-background/70 px-4 py-3.5">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-foreground">
                <ToothIcon className="h-4 w-4 text-primary" />
                2분 양치를 마쳤다면 기록해 주세요.
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                홈의 양치 타이머를 이용하면 완료할 때 자동으로 기록돼요.
              </p>
            </div>
          ) : null}

          {options ? (
            <div>
              <p className={labelClass}>오늘의 상태</p>
              <div className="space-y-2" role="radiogroup" aria-label={`${typeLabel} 선택`}>
                {options.map((item) => {
                  const selected = option === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setOption(item.value)
                        setError('')
                      }}
                      className={cn(
                        'pressable flex min-h-[52px] w-full items-center gap-3 rounded-[16px] border px-4 py-3 text-left text-[14px] font-medium leading-snug transition-colors',
                        selected
                          ? 'border-primary bg-sage-soft text-foreground shadow-[0_8px_18px_-14px_rgba(54,92,72,0.6)]'
                          : 'border-line bg-card text-foreground hover:bg-muted',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2.5 w-2.5 shrink-0 rounded-full',
                          OPTION_DOT[item.tone] ?? 'bg-accent',
                        )}
                      />
                      <span className="min-w-0 flex-1">{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                          selected ? 'border-primary bg-primary' : 'border-line bg-card',
                        )}
                      >
                        {selected ? <span className="h-2 w-2 rounded-full bg-primary-foreground" /> : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          {type === 'weight' ? (
            <div>
              <div className="mb-1.5 flex items-end justify-between gap-2 px-0.5">
                <label htmlFor="record-weight" className="text-[13px] font-semibold text-foreground">
                  몸무게
                </label>
                {latestWeight ? (
                  <span className="text-[12px] text-muted-foreground">
                    {latestWeight.source === 'record' ? '최근 기록' : '등록된 몸무게'} {latestWeight.kg} kg
                  </span>
                ) : null}
              </div>
              <div className="relative">
                <input
                  id="record-weight"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="예: 5.2"
                  value={weight}
                  onChange={(event) => {
                    const raw = event.target.value.replace(',', '.').replace(/[^\d.]/g, '')
                    if (/^\d{0,3}(\.\d?)?$/.test(raw)) {
                      setWeight(raw)
                      setError('')
                    }
                  }}
                  className={cn(inputClass, 'h-12 pr-12 tabular')}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-medium text-muted-foreground">
                  kg
                </span>
              </div>
            </div>
          ) : null}

          {type === 'vet' ? (
            <>
              <div>
                <label htmlFor="record-hospital" className={labelClass}>
                  동물병원 <span className="font-normal text-muted-foreground">(선택)</span>
                </label>
                <input
                  id="record-hospital"
                  type="text"
                  placeholder="예: ○○동물병원"
                  value={hospital}
                  onChange={(event) => {
                    setHospital(event.target.value)
                    setError('')
                  }}
                  className={cn(inputClass, 'min-h-12 py-3')}
                />
              </div>
              <div>
                <label htmlFor="record-detail" className={labelClass}>
                  방문 이유·메모
                </label>
                <textarea
                  id="record-detail"
                  rows={3}
                  placeholder="예: 정기 검진, 치석 상담"
                  value={detail}
                  onChange={(event) => {
                    setDetail(event.target.value)
                    setError('')
                  }}
                  className={cn(inputClass, 'min-h-[96px] resize-none py-3 leading-relaxed')}
                />
              </div>
            </>
          ) : null}

          {type === 'medication' ? (
            <>
              <div>
                <label htmlFor="record-med" className={labelClass}>
                  약 이름
                </label>
                <input
                  id="record-med"
                  type="text"
                  placeholder="예: ○○ 시럽"
                  value={medName}
                  onChange={(event) => {
                    setMedName(event.target.value)
                    setError('')
                  }}
                  className={cn(inputClass, 'min-h-12 py-3')}
                />
              </div>
              <div>
                <label htmlFor="record-detail" className={labelClass}>
                  용량·복용 방법 <span className="font-normal text-muted-foreground">(선택)</span>
                </label>
                <textarea
                  id="record-detail"
                  rows={3}
                  placeholder="예: 1일 2회, 식후 0.5ml"
                  value={detail}
                  onChange={(event) => setDetail(event.target.value)}
                  className={cn(inputClass, 'min-h-[96px] resize-none py-3 leading-relaxed')}
                />
              </div>
            </>
          ) : null}

          {type === 'note' ? (
            <div>
              <label htmlFor="record-detail" className={labelClass}>
                오늘의 메모
              </label>
              <textarea
                id="record-detail"
                rows={5}
                placeholder="아이의 상태나 기억하고 싶은 일을 자유롭게 적어 보세요."
                value={detail}
                onChange={(event) => {
                  setDetail(event.target.value)
                  setError('')
                }}
                className={cn(inputClass, 'min-h-[132px] resize-none py-3 leading-relaxed')}
              />
            </div>
          ) : null}

          {options || type === 'weight' ? (
            <div>
              <label htmlFor="record-memo" className={labelClass}>
                메모 <span className="font-normal text-muted-foreground">(선택)</span>
              </label>
              <textarea
                id="record-memo"
                rows={2}
                placeholder={
                  type === 'weight'
                    ? '예: 목욕 후 측정'
                    : '예: 왼쪽 어금니에 조금 보여요'
                }
                value={detail}
                onChange={(event) => setDetail(event.target.value)}
                className={cn(inputClass, 'min-h-[76px] resize-none py-3 leading-relaxed')}
              />
            </div>
          ) : null}

          <div>
            <label htmlFor={`record-time-${type}`} className={labelClass}>
              시간
            </label>
            <input
              id={`record-time-${type}`}
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className={cn(inputClass, 'min-h-12 py-2.5 tabular')}
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-[14px] bg-clay-soft px-3.5 py-3 text-[13px] font-medium leading-relaxed text-clay"
            >
              {error}
            </p>
          ) : null}

          <Button size="lg" className="w-full" onClick={handleSave}>
            {type === 'brush' ? '양치 기록 남기기' : editing ? '수정 저장하기' : '기록 저장하기'}
          </Button>
        </div>
      )}
    </Sheet>
  )
}
