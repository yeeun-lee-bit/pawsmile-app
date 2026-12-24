'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { PawPrint, Pencil, Plus, TriangleAlert } from 'lucide-react'
import { FrameSheet } from '@/components/shell/frame-sheet'
import { PetForm } from '@/components/pet-form'
import { Button } from '@/components/ui/button'
import { EmptyState, PetAvatar, ScreenHeader } from '@/components/ui/kit'
import { ageLabel, todayKey } from '@/lib/dates'
import { brushedOn, currentStreak, petPhotos } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import type { Pet } from '@/lib/types'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'
import { getUnits, weightText } from '@/lib/units'

type SheetState = { type: 'add' } | { type: 'edit'; pet: Pet } | { type: 'delete'; pet: Pet } | null

export default function PetsPage() {
  const { state, actions } = useApp()
  const [sheet, setSheet] = useState<SheetState>(null)
  const todayK = todayKey()

  const confirmDelete = () => {
    if (sheet?.type !== 'delete') return
    const name = sheet.pet.name
    actions.removePet(sheet.pet.id)
    setSheet(null)
    toast.success(tr("{0}의 기록을 삭제했어요", [name]))
  }

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader
        title={tr("다견 관리")}
        eyebrow="MY PETS"
        backHref="/my"
        right={
          <button
            type="button"
            onClick={() => setSheet({ type: 'add' })}
            aria-label={tr("반려견 추가")}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition hover:bg-sage-700 active:scale-95"
          >
            
            <Plus className="size-[18px]" aria-hidden="true" />
          </button>
        }
      />

      <div className="px-5">
        
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          {tr("아이마다 양치 기록과 훈련 진행이 따로 쌓여요. 홈·기록·촬영·케어는")}{' '}
          <span className="font-semibold text-foreground">{tr("대표 반려견")}</span>{tr("을 기준으로 보여드려요.")}</p>

        {state.pets.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={PawPrint}
            title={tr("등록된 반려견이 없어요")}
            description={tr("아이를 등록하면 양치, 사진, 관찰 기록을 각각 관리할 수 있어요.")}
            action={
              <Button
                type="button"
                onClick={() => setSheet({ type: 'add' })}
                className="h-11 rounded-full px-5 text-[13.5px] font-semibold"
              >
                
                <Plus className="size-4" aria-hidden="true" />{tr("반려견 추가하기")}</Button>
            }
          />
        ) : (
          <ul className="mt-4 space-y-3">
            
            {state.pets.map((pet) => {
              const active = pet.id === state.activePetId
              const doneToday = Boolean(brushedOn(state, pet.id, todayK))
              const streak = currentStreak(state, pet.id, todayK)
              const photoCount = petPhotos(state, pet.id).length
              return (
                <li
                  key={pet.id}
                  className={cn(
                    'rounded-[1.8rem] border bg-card p-4 transition-colors',
                    active ? 'border-primary/50 ring-1 ring-primary/25' : 'border-border/80',
                  )}
                >
                  
                  <div className="flex items-start gap-3.5">
                    
                    <PetAvatar pet={pet} size="lg" />
                    <div className="min-w-0 flex-1">
                      
                      <div className="flex flex-wrap items-center gap-2">
                        
                        <p className="text-[18px] font-bold leading-tight tracking-tight">{pet.name}</p>
                        {active && (
                          <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                            {tr("대표")}</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
                        
                        {pet.breed} · {ageLabel(pet.birthDate)} ·{' '}
                        {pet.sex === 'male' ? tr("남아") : tr("여아")}
                        {pet.weightKg ? ` · ${weightText(pet.weightKg, getUnits(state.settings).weight)}` : ''}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-muted-foreground">
                        
                        <span className="inline-flex items-center gap-1.5">
                          
                          <span
                            className={cn(
                              'size-1.5 rounded-full',
                              doneToday ? 'bg-primary' : 'bg-apricot',
                            )}
                            aria-hidden="true"
                          />{tr("오늘 양치")}{' '}{doneToday ? tr("완료") : tr("전")}
                        </span>
                        <span className="tabular-nums">{tr("연속 {0}일", [streak])}</span>
                        <span className="tabular-nums">{tr("사진 {0}장", [photoCount])}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex gap-2">
                    
                    {!active && (
                      <button
                        type="button"
                        onClick={() => {
                          actions.setActivePet(pet.id)
                          toast.success(tr("{0}를 대표 반려견으로 설정했어요", [pet.name]))
                        }}
                        className="h-9 flex-1 rounded-full bg-secondary px-2 text-[12px] font-semibold text-secondary-foreground transition hover:bg-sage-100"
                      >
                        {tr("대표로 설정")}</button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSheet({ type: 'edit', pet })}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-border text-[12px] font-semibold text-foreground transition hover:bg-muted"
                    >
                      
                      <Pencil className="size-3.5" aria-hidden="true" />{tr("수정")}</button>
                    <button
                      type="button"
                      onClick={() => setSheet({ type: 'delete', pet })}
                      className="h-9 flex-1 rounded-full border border-border text-[12px] font-semibold text-clay transition hover:bg-clay-soft"
                    >
                      {tr("삭제")}</button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {state.pets.length > 0 && (
          <button
            type="button"
            onClick={() => setSheet({ type: 'add' })}
            className="mt-3 inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-primary/40 bg-secondary/50 text-[13.5px] font-semibold text-primary transition hover:border-primary hover:bg-secondary"
          >
            
            <Plus className="size-4" aria-hidden="true" />{tr("또 다른 반려견 추가")}</button>
        )}
      </div>

      <FrameSheet
        open={sheet?.type === 'add'}
        onClose={() => setSheet(null)}
        title={tr("반려견 추가")}
        description={tr("새 아이의 건강 기록을 시작해요.")}
      >
        
        {sheet?.type === 'add' && (
          <PetForm
            mode="create"
            submitLabel={tr("반려견 등록하기")}
            onSubmit={(input) => {
              const pet = actions.addPet(input)
              setSheet(null)
              toast.success(tr("{0}를 등록했어요", [pet.name]), {
                description: tr("대표 반려견으로 설정되었어요."),
              })
            }}
          />
        )}
      </FrameSheet>

      <FrameSheet
        open={sheet?.type === 'edit'}
        onClose={() => setSheet(null)}
        title={tr("반려견 정보 수정")}
        description={tr("이름, 생일, 고민 등을 언제든 바꿀 수 있어요.")}
      >
        
        {sheet?.type === 'edit' && (
          <PetForm
            key={sheet.pet.id}
            mode="edit"
            initial={sheet.pet}
            submitLabel={tr("수정 내용 저장하기")}
            onSubmit={(input) => {
              if (sheet.type !== 'edit') return
              actions.updatePet(sheet.pet.id, input)
              setSheet(null)
              toast.success(tr("반려견 정보를 수정했어요"))
            }}
          />
        )}
      </FrameSheet>

      <FrameSheet
        open={sheet?.type === 'delete'}
        onClose={() => setSheet(null)}
        placement="center"
        title={sheet?.type === 'delete' ? tr("{0}를 삭제할까요?", [sheet.pet.name]) : tr("반려견 삭제")}
        description={tr("삭제한 기록은 되돌릴 수 없어요.")}
      >
        
        {sheet?.type === 'delete' && (
          <div className="space-y-4">
            
            <div className="flex items-start gap-3 rounded-2xl bg-clay-soft p-3.5 text-clay">
              
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p className="text-[12.5px] font-medium leading-relaxed">{tr("{0}의 양치 기록, 구강 사진, 관찰·진료 이력, 훈련 진행이 모두 함께 삭제돼요.", [sheet.pet.name])}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              
              <Button
                type="button"
                variant="outline"
                onClick={() => setSheet(null)}
                className="h-11 rounded-full text-[13px] font-semibold"
              >
                {tr("취소")}</Button>
              <Button
                type="button"
                onClick={confirmDelete}
                className="h-11 rounded-full bg-clay text-[13px] font-semibold text-cream hover:bg-clay/90"
              >
                {tr("삭제하기")}</Button>
            </div>
          </div>
        )}
      </FrameSheet>
    </div>
  )
}
