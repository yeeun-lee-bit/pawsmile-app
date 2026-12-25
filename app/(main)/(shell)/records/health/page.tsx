'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import { NoPetState } from '@/components/shell/no-pet'
import { TrendChart } from '@/components/trend-chart'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, ScreenHeader, Segmented, SectionTitle } from '@/components/ui/kit'
import { dayLabel, todayKey } from '@/lib/dates'
import { KIND_LABEL, bcsBand, dailyTotals, describeEntry, petHealth } from '@/lib/health'
import { tr } from '@/lib/i18n'
import { getActivePet } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { HEALTH_KINDS, type HealthEntry, type HealthKind } from '@/lib/types'
import {
  distanceFromKm, distanceToKm, getUnits, tempSymbol, tempToC, waterFromMl, waterToMl, waterUnit, weightFromKg, weightToKg,
} from '@/lib/units'
import { cn } from '@/lib/utils'

const EMPTY = { value: '', amount: '', minutes: '', distance: '', temp: '', memo: '' }

export default function HealthPage() {
  const { state, actions } = useApp()
  const pet = getActivePet(state)
  const [kind, setKind] = useState<HealthKind>('weight')
  const [date, setDate] = useState(todayKey())
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  if (!pet) return <NoPetState />

  const units = getUnits(state.settings)
  const entries = petHealth(state, pet.id, kind)
  const set = (patch: Partial<typeof EMPTY>) => { setForm((f) => ({ ...f, ...patch })); setError('') }
  const parse = (text: string) => (text.trim() ? Number(text) : undefined)
  const inRange = (n: number | undefined, min: number, max: number) => n !== undefined && Number.isFinite(n) && n >= min && n <= max

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!date || date > todayKey()) return setError(tr('오늘 이전의 날짜를 선택해 주세요.'))
    const input: Omit<HealthEntry, 'id' | 'createdAt'> = { petId: pet.id, date, kind, memo: form.memo }
    if (kind === 'weight') {
      const kg = weightToKg(Number(form.value), units.weight)
      if (!inRange(kg, 0.1, 120)) return setError(tr('체중을 올바르게 입력해 주세요.'))
      input.value = kg
    } else if (kind === 'bcs') {
      const score = Number(form.value)
      if (!inRange(score, 1, 9)) return setError(tr('체형 점수를 골라 주세요.'))
      input.value = score
    } else if (kind === 'water') {
      const ml = waterToMl(Number(form.value), units.weight)
      if (!inRange(ml, 1, 20000)) return setError(tr('마신 양을 올바르게 입력해 주세요.'))
      input.value = ml
    } else if (kind === 'meal') {
      if (!form.amount.trim()) return setError(tr('먹은 양을 적어 주세요.'))
      input.amount = form.amount.trim()
    } else {
      const minutes = parse(form.minutes)
      const distance = parse(form.distance)
      const temp = parse(form.temp)
      if (!inRange(minutes, 1, 1440)) return setError(tr('산책 시간(분)을 입력해 주세요.'))
      if (distance !== undefined && !inRange(distance, 0, 500)) return setError(tr('거리를 다시 확인해 주세요.'))
      if (temp !== undefined && !inRange(tempToC(temp, units.temp), -60, 60)) return setError(tr('기온을 다시 확인해 주세요.'))
      input.minutes = minutes
      if (distance !== undefined) input.distanceKm = distanceToKm(distance, units.distance)
      if (temp !== undefined) input.tempC = tempToC(temp, units.temp)
    }
    actions.addHealth(input)
    setForm(EMPTY)
    toast.success(tr('기록을 저장했어요'))
  }

  const oldestFirst = [...entries].reverse()
  const chart =
    kind === 'weight'
      ? { title: tr('체중 변화'), unit: units.weight as string, points: oldestFirst.slice(-12).map((h) => ({ date: h.date, value: weightFromKg(h.value ?? 0, units.weight) })), type: 'line' as const }
      : kind === 'bcs'
        ? { title: tr('체형 점수 변화'), unit: '/9', points: oldestFirst.slice(-12).map((h) => ({ date: h.date, value: h.value ?? 0 })), type: 'line' as const }
        : kind === 'water'
          ? { title: tr('하루 음수량'), unit: waterUnit(units.weight), points: dailyTotals(entries, (h) => h.value).slice(-14).map((p) => ({ date: p.date, value: waterFromMl(p.value, units.weight) })), type: 'bar' as const }
          : kind === 'walk'
            ? { title: tr('하루 산책 시간'), unit: tr('분 단위'), points: dailyTotals(entries, (h) => h.minutes).slice(-14), type: 'bar' as const }
            : null

  const numberInput = (id: string, label: string, key: keyof typeof EMPTY, suffix: string, optional = false) => (
    <Field label={label} htmlFor={id} hint={optional ? tr('선택') : undefined}>
      <div className="relative">
        <Input id={id} type="number" inputMode="decimal" step="any" value={form[key]} onChange={(e) => set({ [key]: e.target.value })} className="pr-14" />
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12.5px] text-muted-foreground">{suffix}</span>
      </div>
    </Field>
  )

  return (
    <div className="anim-rise pb-8">
      <ScreenHeader title={tr('건강 기록')} eyebrow="HEALTH LOG" backHref="/records" />
      <div className="space-y-4 px-5">
        <Segmented<HealthKind>
          ariaLabel={tr('기록 종류')}
          size="sm"
          value={kind}
          onChange={(next) => { setKind(next); setForm(EMPTY); setError('') }}
          options={HEALTH_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))}
        />

        <form onSubmit={submit} noValidate className="space-y-3 rounded-[1.7rem] border border-border/80 bg-card p-4">
          <Field label={tr('날짜')} htmlFor="health-date">
            <Input id="health-date" type="date" value={date} max={todayKey()} onChange={(e) => setDate(e.target.value)} />
          </Field>
          {kind === 'weight' && numberInput('health-weight', tr('체중'), 'value', units.weight)}
          {kind === 'water' && numberInput('health-water', tr('마신 양'), 'value', waterUnit(units.weight))}
          {kind === 'meal' && (
            <Field label={tr('먹은 양')} htmlFor="health-meal" hint={tr('예: 60 g, 1컵')}>
              <Input id="health-meal" value={form.amount} maxLength={40} onChange={(e) => set({ amount: e.target.value })} />
            </Field>
          )}
          {kind === 'walk' && (
            <>
              {numberInput('health-minutes', tr('산책 시간'), 'minutes', tr('분 단위'))}
              <div className="grid grid-cols-2 gap-3">
                {numberInput('health-distance', tr('거리'), 'distance', units.distance, true)}
                {numberInput('health-temp', tr('기온'), 'temp', tempSymbol(units.temp), true)}
              </div>
            </>
          )}
          {kind === 'bcs' && (
            <fieldset>
              <legend className="text-[12.5px] font-semibold">{tr('체형 점수(BCS, 1~9)')}</legend>
              <div className="mt-2 grid grid-cols-9 gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={form.value === String(n)}
                    onClick={() => set({ value: String(n) })}
                    className={cn('h-10 rounded-lg border text-[14px] font-semibold', form.value === String(n) ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <ul className="mt-2 space-y-1 text-[11.5px] leading-relaxed text-muted-foreground">
                <li>1–3 {bcsBand(1)}: {tr('갈비뼈가 눈에 띄거나 지방이 거의 만져지지 않아요')}</li>
                <li>4–5 {bcsBand(5)}: {tr('갈비뼈가 쉽게 만져지고 위에서 보면 허리가 보여요')}</li>
                <li>6–9 {bcsBand(9)}: {tr('갈비뼈를 만지기 어렵고 허리선이 흐려요')}</li>
              </ul>
              <p className="mt-1 text-[11.5px] text-muted-foreground">{tr('집에서 본 점수는 참고용이에요. 정확한 평가는 수의사에게 받으세요.')}</p>
            </fieldset>
          )}
          <Field label={tr('메모')} htmlFor="health-memo" hint={kind === 'meal' ? tr('음식·간식 이름을 적어 두면 상담에 도움이 돼요.') : tr('선택')}>
            <Input id="health-memo" value={form.memo} maxLength={200} onChange={(e) => set({ memo: e.target.value })} />
          </Field>
          {error && <p role="alert" className="text-[12px] font-medium text-clay">{error}</p>}
          <Button type="submit" className="h-12 w-full rounded-full text-[15px] font-semibold">{tr('저장하기')}</Button>
        </form>

        {chart && chart.points.length > 0 && <TrendChart title={chart.title} unit={chart.unit} points={chart.points} kind={chart.type} />}

        <section aria-label={tr('최근 기록')}>
          <SectionTitle title={tr('최근 기록')} />
          {entries.length === 0 ? (
            <p className="rounded-[1.6rem] border border-dashed border-border p-4 text-[12.5px] text-muted-foreground">{tr('아직 기록이 없어요.')}</p>
          ) : (
            <ul className="divide-y divide-border/60 rounded-[1.7rem] border border-border/80 bg-card">
              {entries.slice(0, 30).map((h) => (
                <li key={h.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-semibold">{describeEntry(h, units)}</p>
                    <p className="text-[11.5px] break-words text-muted-foreground">{[dayLabel(h.date), h.memo].filter(Boolean).join(' · ')}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={tr('{0} 기록 삭제', [`${dayLabel(h.date)} ${describeEntry(h, units)}`])}
                    onClick={() => { if (window.confirm(tr('이 기록을 삭제할까요?'))) actions.removeHealth(h.id) }}
                    className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
