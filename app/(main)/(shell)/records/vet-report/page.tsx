'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Copy, Printer, Share2 } from 'lucide-react'
import { NoPetState } from '@/components/shell/no-pet'
import { ScreenHeader, Segmented } from '@/components/ui/kit'
import { SEVERITY_LABEL, SYMPTOM_LABEL, TREATMENT_LABEL } from '@/lib/content'
import { ageLabel, dayLabel, daysAgoKey, todayKey } from '@/lib/dates'
import { KIND_LABEL, dailyTotals, describeEntry, petHealth } from '@/lib/health'
import { tr } from '@/lib/i18n'
import { getActivePet, petLogs, petObservations, petTreatments } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { distanceFromKm, getUnits, waterFromMl, waterUnit, weightText } from '@/lib/units'

export default function VetReportPage() {
  const { state } = useApp()
  const pet = getActivePet(state)
  const [days, setDays] = useState<'30' | '90' | '365'>('90')

  if (!pet) return <NoPetState />

  const units = getUnits(state.settings)
  const from = daysAgoKey(Number(days) - 1)
  const inRange = <T extends { date: string }>(list: T[]) => list.filter((x) => x.date >= from && x.date <= todayKey())
  const health = inRange(petHealth(state, pet.id))
  const of = (kind: string) => health.filter((h) => h.kind === kind)
  const line = (date: string, ...parts: (string | undefined)[]) => [dayLabel(date), ...parts].filter(Boolean).join(' · ')
  const average = (list: { value: number }[]) => (list.length ? list.reduce((a, b) => a + b.value, 0) / list.length : 0)

  const visits = inRange(petTreatments(state, pet.id))
  const vaccines = petTreatments(state, pet.id).filter((t) => t.type === 'vaccine')
  const water = dailyTotals(of('water'), (h) => h.value)
  const walks = dailyTotals(of('walk'), (h) => h.minutes)
  const distance = of('walk').reduce((a, h) => a + (h.distanceKm ?? 0), 0)
  const brushed = new Set(inRange(petLogs(state, pet.id)).map((l) => l.date)).size

  const visitLine = (t: (typeof visits)[number]) =>
    line(t.date, TREATMENT_LABEL[t.type], t.clinic, t.memo, t.nextDate && tr('다음 예정 {0}', [dayLabel(t.nextDate)]))

  const sections: { title: string; lines: string[] }[] = [
    { title: KIND_LABEL.weight, lines: of('weight').map((h) => line(h.date, describeEntry(h, units), h.memo)) },
    { title: tr('체형 점수(BCS, 1~9)'), lines: of('bcs').map((h) => line(h.date, describeEntry(h, units), h.memo)) },
    { title: tr('예방접종(전체 기간)'), lines: vaccines.map(visitLine) },
    { title: tr('병원 방문'), lines: visits.filter((t) => t.type !== 'vaccine').map(visitLine) },
    {
      title: tr('관찰 기록'),
      lines: inRange(petObservations(state, pet.id)).map((o) =>
        line(o.date, o.symptoms.map((s) => SYMPTOM_LABEL[s] ?? s).join(', '), tr('심각도 {0}', [SEVERITY_LABEL[o.severity]]), o.memo)),
    },
    { title: KIND_LABEL.meal, lines: of('meal').slice(0, 20).map((h) => line(h.date, h.amount, h.memo)) },
    {
      title: tr('생활 요약'),
      lines: [
        tr('양치한 날: {0}일 / 최근 {1}일', [brushed, days]),
        water.length ? tr('음수량: 기록한 날 평균 {0} {1} ({2}일 기록)', [waterFromMl(average(water), units.weight), waterUnit(units.weight), water.length]) : '',
        walks.length ? tr('산책: 기록한 날 평균 {0}분 ({1}일 기록)', [Math.round(average(walks)), walks.length]) : '',
        distance ? tr('산책 거리 합계: {0} {1}', [distanceFromKm(distance, units.distance), units.distance]) : '',
      ].filter(Boolean),
    },
  ]

  const header = [
    pet.name,
    pet.breed,
    ageLabel(pet.birthDate),
    tr('생일 {0}', [pet.birthDate]),
    pet.sex === 'male' ? tr('남아') : tr('여아'),
    pet.weightKg ? weightText(pet.weightKg, units.weight) : '',
  ].filter(Boolean).join(' · ')
  const notice = tr('보호자가 직접 기록한 내용이며 진단이나 검사 결과가 아닙니다.')
  const text = [
    tr('PAWSMILE 건강 기록 리포트'),
    header,
    tr('기간: {0} ~ {1}', [from, todayKey()]),
    ...sections.flatMap((s) => ['', `[${s.title}]`, ...(s.lines.length ? s.lines : [tr('기록 없음')])]),
    '',
    notice,
  ].join('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(tr('리포트를 복사했어요'))
    } catch {
      toast.error(tr('복사하지 못했어요'))
    }
  }
  const share = async () => {
    if (!navigator.share) return copy()
    try {
      await navigator.share({ title: tr('PAWSMILE 건강 기록 리포트'), text })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') await copy()
    }
  }

  const button = 'inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-card text-[13px] font-semibold'
  const canPrint = typeof window !== 'undefined' && !('Capacitor' in window)

  return (
    <div className="anim-rise pb-8">
      <div className="print:hidden">
        <ScreenHeader title={tr('수의사용 리포트')} eyebrow="VET REPORT" backHref="/records" />
      </div>
      <div className="space-y-4 px-5">
        <div className="space-y-3 print:hidden">
          <Segmented<'30' | '90' | '365'>
            ariaLabel={tr('기간')}
            size="sm"
            value={days}
            onChange={setDays}
            options={[{ value: '30', label: tr('30일') }, { value: '90', label: tr('90일') }, { value: '365', label: tr('1년') }]}
          />
          <div className="flex gap-2">
            <button type="button" onClick={share} className={button}><Share2 className="size-4" aria-hidden="true" />{tr('공유')}</button>
            <button type="button" onClick={copy} className={button}><Copy className="size-4" aria-hidden="true" />{tr('복사')}</button>
            {canPrint && <button type="button" onClick={() => window.print()} className={button}><Printer className="size-4" aria-hidden="true" />{tr('인쇄·PDF')}</button>}
          </div>
        </div>
        <article className="rounded-[1.7rem] border border-border/80 bg-card p-4 break-words print:border-0 print:p-0">
          <h2 className="text-[16px] font-bold">{tr('PAWSMILE 건강 기록 리포트')}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed">{header}</p>
          <p className="text-[12px] text-muted-foreground">{tr('기간: {0} ~ {1}', [from, todayKey()])}</p>
          {sections.map((s) => (
            <section key={s.title} className="mt-4">
              <h3 className="border-b border-border pb-1 text-[13px] font-bold">{s.title}</h3>
              {s.lines.length ? (
                <ul className="mt-1.5 space-y-1 text-[12.5px] leading-relaxed">
                  {s.lines.map((l, i) => <li key={i}>{l}</li>)}
                </ul>
              ) : (
                <p className="mt-1.5 text-[12px] text-muted-foreground">{tr('기록 없음')}</p>
              )}
            </section>
          ))}
          <p className="mt-4 text-[11.5px] text-muted-foreground">{notice}</p>
        </article>
      </div>
    </div>
  )
}
