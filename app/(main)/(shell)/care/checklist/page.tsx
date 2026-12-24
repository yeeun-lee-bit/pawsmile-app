'use client'

import { useState } from 'react'
import { NoPetState } from '@/components/shell/no-pet'
import { ScreenHeader, Segmented } from '@/components/ui/kit'
import { CARE_STAGES, SOURCES, careKey, itemsForStage, suggestStage, type CareStage } from '@/lib/careplan'
import { dayLabel } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { getActivePet } from '@/lib/selectors'
import { useApp } from '@/lib/store'

export default function ChecklistPage() {
  const { state, actions } = useApp()
  const pet = getActivePet(state)
  const [chosen, setChosen] = useState<CareStage | null>(null)

  if (!pet) return <NoPetState />

  const stage = chosen ?? suggestStage(pet.birthDate)
  const items = itemsForStage(stage)
  const done = new Map(state.careChecks.filter((c) => c.petId === pet.id).map((c) => [c.itemId, c.doneAt]))
  const count = items.filter((i) => done.has(careKey(stage, i.id))).length

  return (
    <div className="anim-rise pb-8">
      <ScreenHeader title={tr('생애주기 체크리스트')} eyebrow="LIFE STAGE" backHref="/care" />
      <div className="space-y-4 px-5">
        <Segmented<CareStage> ariaLabel={tr('생애주기')} size="sm" value={stage} onChange={setChosen} options={CARE_STAGES} />
        <p className="text-[12px] leading-relaxed text-muted-foreground">
          {CARE_STAGES.find((s) => s.value === stage)?.range}. {tr('나이로 추천한 단계예요. 시니어 시점은 예상 수명에 따라 달라 수의사와 상의해 고르세요.')}
        </p>
        <p className="text-[13px] font-bold" aria-live="polite">{tr('{0} / {1} 확인', [count, items.length])}</p>
        <ul className="divide-y divide-border/60 rounded-[1.7rem] border border-border/80 bg-card">
          {items.map((item) => {
            const key = careKey(stage, item.id)
            const doneAt = done.get(key)
            return (
              <li key={key}>
                <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
                  <input type="checkbox" checked={Boolean(doneAt)} onChange={(e) => actions.setCareCheck(pet.id, key, e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold text-sage-700">{item.area}</span>
                    <span className="block text-[13.5px] leading-relaxed">{item.text}</span>
                    {doneAt && <span className="block text-[11px] text-muted-foreground">{tr('확인한 날: {0}', [dayLabel(doneAt)])}</span>}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
        <p className="text-[11.5px] leading-relaxed text-muted-foreground">
          {tr('이 목록은 상담 준비를 돕는 것이며 진단·처방이 아니에요. 예방접종 종류와 일정은 나라와 지역, 아이 상태에 따라 달라 앱이 정하지 않아요. 현지 수의사의 안내를 따르세요.')}
        </p>
        <details className="rounded-[1.6rem] border border-border/80 bg-card p-4">
          <summary className="cursor-pointer text-[13px] font-bold">{tr('참고한 연구와 지침')}</summary>
          <ul className="mt-3 space-y-3 text-[12px] leading-relaxed">
            {SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">{s.title}</a> ({s.year})
                <span className="block text-muted-foreground">{s.use}</span>
                <span className="block text-muted-foreground">{s.license}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  )
}
