'use client'

import { Segmented } from '@/components/ui/kit'
import { getLocale, setLocale, tr, type Locale } from '@/lib/i18n'
import { useApp } from '@/lib/store'
import { getUnits, type DistanceUnit, type TempUnit, type WeightUnit } from '@/lib/units'

export function LanguageSwitch() {
  return (
    <Segmented<Locale>
      ariaLabel="Language / 언어"
      size="sm"
      value={getLocale()}
      onChange={(next) => { if (next !== getLocale()) setLocale(next) }}
      options={[{ value: 'ko', label: '한국어' }, { value: 'en', label: 'English' }]}
    />
  )
}

export function Preferences() {
  const { state, actions } = useApp()
  const units = getUnits(state.settings)
  const row = (label: string, control: React.ReactNode) => (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[13px] font-semibold">{label}</span>
      <div className="w-48">{control}</div>
    </div>
  )
  return (
    <section aria-label={tr('언어와 단위')} className="mt-6">
      <h2 className="mb-2 px-1 text-[11px] font-semibold tracking-[0.2em] text-sage-700">{tr('언어와 단위')}</h2>
      <div className="space-y-3 rounded-[1.7rem] border border-border/80 bg-card p-4">
        {row(tr('언어'), <LanguageSwitch />)}
        {row(tr('체중'), <Segmented<WeightUnit> ariaLabel={tr('체중 단위')} size="sm" value={units.weight} onChange={(weightUnit) => actions.updateSettings({ weightUnit })} options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]} />)}
        {row(tr('거리'), <Segmented<DistanceUnit> ariaLabel={tr('거리 단위')} size="sm" value={units.distance} onChange={(distanceUnit) => actions.updateSettings({ distanceUnit })} options={[{ value: 'km', label: 'km' }, { value: 'mi', label: 'mile' }]} />)}
        {row(tr('기온'), <Segmented<TempUnit> ariaLabel={tr('기온 단위')} size="sm" value={units.temp} onChange={(tempUnit) => actions.updateSettings({ tempUnit })} options={[{ value: 'c', label: '°C' }, { value: 'f', label: '°F' }]} />)}
      </div>
    </section>
  )
}
