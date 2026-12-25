'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import {
  Camera,
  Download,
  Info,
  PawPrint,
  RotateCcw,
  Stethoscope,
  Timer,
  TriangleAlert,
} from 'lucide-react'
import { FrameSheet } from '@/components/shell/frame-sheet'
import { Button } from '@/components/ui/button'
import { ScreenHeader, StatTile } from '@/components/ui/kit'
import { todayKey } from '@/lib/dates'
import { useApp } from '@/lib/store'
import { isAppState } from '@/lib/validate'
import { tr } from '@/lib/i18n'

export default function DataPage() {
  const { state, actions, demo } = useApp()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const totalRecords =
    state.brushing.length +
    state.photos.length +
    state.observations.length +
    state.treatments.length +
    state.health.length

  const exportData = () => {
    try {
      const payload = {
        app: 'PAWSMILE',
        version: 1,
        exportedAt: new Date().toISOString(),
        state,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `pawsmile-backup-${todayKey()}.json`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 2000)
      toast.success(tr("데이터를 내보냈어요"), {
        description: tr("{0}건의 기록을 JSON 파일로 저장했어요.", [totalRecords]),
      })
    } catch {
      toast.error(tr("내보내기에 실패했어요"), { description: tr("잠시 후 다시 시도해 주세요.") })
    }
  }

  const importData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      const next = data?.state
      if (data?.app !== 'PAWSMILE' || data.version !== 1 || !isAppState(next)) throw new Error('invalid')
      if (!window.confirm(tr("현재 기록을 백업 파일 내용으로 덮어쓸까요?"))) return
      actions.restore(next)
      toast.success(tr("백업을 복원했어요"))
    } catch {
      toast.error(tr("PAWSMILE 백업 파일이 아니거나 손상됐어요"))
    }
  }

  const restoreDemo = () => {
    actions.loadDemo()
    toast.success(tr("체험 모드를 시작했어요"), {
      description: tr("실제 기록은 그대로 보관돼요."),
    })
  }

  const deleteAll = () => {
    actions.resetAll()
    setConfirmOpen(false)
    toast.success(tr("모든 데이터를 삭제했어요"), {
      description: tr("새 반려견을 등록해 다시 시작할 수 있어요."),
    })
  }

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("데이터 관리")} eyebrow="DATA & PRIVACY" backHref="/my" />

      <div className="px-5">
        
        <p className="text-[13px] leading-relaxed text-muted-foreground">{tr("{0}님의 PAWSMILE 기록을 안전하게 내보내거나 정리할 수 있어요.", [state.guardianName])}</p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          
          <StatTile icon={PawPrint} label={tr("반려견")} value={state.pets.length} unit={tr("마리")} />
          <StatTile icon={Timer} label={tr("양치 기록")} value={state.brushing.length} unit={tr("건")} />
          <StatTile icon={Camera} label={tr("구강 사진")} value={state.photos.length} unit={tr("장")} />
          <StatTile
            icon={Stethoscope}
            label={tr("관찰·진료 기록")}
            value={state.observations.length + state.treatments.length}
            unit={tr("건")}
          />
        </div>

        <section
          className="mt-4 rounded-[1.7rem] border border-border/80 bg-card p-4"
          aria-label={tr("데이터 내보내기")}
        >
          
          <div className="flex items-start gap-3">
            
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
              
              <Download className="size-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              
              <h2 className="text-[14px] font-bold tracking-tight">{tr("내 데이터 내보내기")}</h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                {tr("반려견 정보와 모든 기록을 JSON 파일 하나로 저장해요. 병원에서 보여주거나 백업할 때 유용해요.")}</p>
            </div>
          </div>
          <Button
            type="button"
            onClick={exportData}
            disabled={totalRecords === 0 && state.pets.length === 0}
            className="mt-4 h-11 w-full rounded-full text-[13.5px] font-semibold"
          >
            
            <Download className="size-4" aria-hidden="true" />{tr("JSON 파일 다운로드")}</Button>
        </section>

        {!demo && (
          <label className="mt-3 flex h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-[13.5px] font-semibold focus-within:ring-2">
            {tr("백업 파일에서 복원")}<input type="file" accept="application/json,.json" className="sr-only" onChange={importData} />
          </label>
        )}

        <section
          className="mt-3 rounded-[1.7rem] border border-border/80 bg-card p-4"
          aria-label={tr("체험 모드")}
        >
          
          <div className="flex items-start gap-3">
            
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
              
              <RotateCcw className="size-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              
              <h2 className="text-[14px] font-bold tracking-tight">{tr("체험 모드")}</h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                {tr("샘플 반려견 미루와 마루의 기록으로 둘러봐요. 체험 중 변경은 저장되지 않아요.")}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={restoreDemo}
            className="mt-4 h-11 w-full rounded-full text-[13.5px] font-semibold"
          >
            
            <RotateCcw className="size-4" aria-hidden="true" />{tr("체험 모드 시작")}</Button>
        </section>

        <section
          className="mt-3 rounded-[1.7rem] border border-clay/25 bg-clay-soft/50 p-4"
          aria-label={tr("모든 데이터 삭제")}
        >
          
          <div className="flex items-start gap-3">
            
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card text-clay">
              
              <TriangleAlert className="size-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              
              <h2 className="text-[14px] font-bold tracking-tight text-clay">{tr("모든 데이터 삭제")}</h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-clay/85">
                {tr("반려견과 모든 기록, 알림 설정이 삭제돼요. 삭제한 데이터는 되돌릴 수 없어요.")}</p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={demo || (state.pets.length === 0 && totalRecords === 0)}
            className="mt-4 h-11 w-full rounded-full bg-clay text-[13.5px] font-semibold text-cream transition hover:bg-clay/90 disabled:bg-clay/30 disabled:text-cream/70"
          >
            {tr("모든 데이터 삭제")}</Button>
        </section>

        <div className="mt-4 flex items-start gap-2.5 rounded-[1.5rem] bg-secondary/70 p-4">
          
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-[12px] leading-relaxed text-secondary-foreground">
            {tr("기록은 이 기기에만 저장돼요. 앱 삭제나 브라우저 데이터 삭제에 대비해 백업해 주세요. PAWSMILE은 수의학적 진단을 대신하지 않으니 이상이 보이면 동물병원에 상담하세요.")}{' '}
            <a href="/privacy" className="underline">{tr("개인정보처리방침")}</a> · <a href="/terms" className="underline">{tr("이용약관")}</a>
          </p>
        </div>
      </div>

      <FrameSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        placement="center"
        title={tr("모든 데이터를 삭제할까요?")}
        description={tr("이 작업은 되돌릴 수 없어요.")}
      >
        
        <div className="space-y-4">
          
          <div className="flex items-start gap-3 rounded-2xl bg-clay-soft p-3.5 text-clay">
            
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p className="text-[12.5px] font-medium leading-relaxed">{tr("반려견 {0}마리와 기록 {1}건, 알림 설정이 모두 삭제돼요.", [state.pets.length, totalRecords])}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              className="h-11 rounded-full text-[13px] font-semibold"
            >
              {tr("취소")}</Button>
            <Button
              type="button"
              onClick={deleteAll}
              className="h-11 rounded-full bg-clay text-[13px] font-semibold text-cream hover:bg-clay/90"
            >
              {tr("모두 삭제")}</Button>
          </div>
        </div>
      </FrameSheet>
    </div>
  )
}
