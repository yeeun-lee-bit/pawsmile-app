'use client'

import type { LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import {
  CalendarClock,
  Camera,
  FileText,
  Info,
  Megaphone,
  Timer,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Field, ScreenHeader, Toggle } from '@/components/ui/kit'
import { useApp } from '@/lib/store'
import type { Settings } from '@/lib/types'
import { tr } from '@/lib/i18n'

function SettingRow({
  icon: Icon,
  id,
  title,
  description,
  checked,
  onChange,
  children,
}: {
  icon: LucideIcon
  id: string
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
  children?: React.ReactNode
}) {
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      
      <div className="flex items-start justify-between gap-4">
        
        <div className="flex min-w-0 items-start gap-3">
          
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
            
            <Icon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            
            <label htmlFor={id} className="cursor-pointer text-[14px] font-bold tracking-tight">
              
              {title}
            </label>
            <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </div>
        <Toggle id={id} checked={checked} onChange={onChange} label={title} />
      </div>
      {children}
    </li>
  )
}

export default function NotificationsPage() {
  const { state, actions } = useApp()
  const { settings } = state

  const save = (patch: Partial<Settings>) => {
    actions.updateSettings(patch)
    toast.success(tr("알림 설정을 저장했어요"), { id: 'notification-settings' })
  }

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title={tr("알림 설정")} eyebrow="REMINDERS" backHref="/my" />

      <div className="px-5">
        
        <p className="text-[13px] leading-relaxed text-muted-foreground">{tr("{0}님이 원하는 알림을 미리 골라 두세요. 기기 알림 발송은 아직 준비 중이에요.", [state.guardianName])}</p>

        <section className="mt-4 rounded-[1.7rem] border border-border/80 bg-card p-4" aria-label={tr("양치 알림")}>
          
          <ul>
          
          <SettingRow
            icon={Timer}
            id="rem-brushing"
            title={tr("매일 양치 알림")}
            description={tr("원하는 양치 시간을 저장해요 (알림 준비 중)")}
            checked={settings.brushingReminder}
            onChange={(checked) => save({ brushingReminder: checked })}
          >
            
            {settings.brushingReminder && (
              <Field label={tr("알림 시간")} htmlFor="rem-brushing-time" className="mt-4">
                
                <Input
                  id="rem-brushing-time"
                  type="time"
                  value={settings.brushingTime}
                  onChange={(event) => save({ brushingTime: event.target.value })}
                />
              </Field>
            )}
          </SettingRow>
          </ul>
        </section>

        <section
          className="mt-4 rounded-[1.7rem] border border-border/80 bg-card p-4"
          aria-label={tr("기타 알림")}
        >
          
          <ul className="divide-y divide-border/60">
            
            <SettingRow
              icon={Camera}
              id="rem-photo"
              title={tr("구강 사진 리마인더")}
              description={tr("매주 일요일 오전 11:00 · 알림 준비 중")}
              checked={settings.photoReminder}
              onChange={(checked) => save({ photoReminder: checked })}
            />
            <SettingRow
              icon={CalendarClock}
              id="rem-vet"
              title={tr("진료·관리 일정 알림")}
              description={tr("예정일 7일 전·하루 전 알림 (준비 중)")}
              checked={settings.vetReminder}
              onChange={(checked) => save({ vetReminder: checked })}
            />
            <SettingRow
              icon={FileText}
              id="rem-report"
              title={tr("주간 구강 리포트")}
              description={tr("월요일 아침, 지난주 기록을 요약해 드려요 (준비 중)")}
              checked={settings.weeklyReport}
              onChange={(checked) => save({ weeklyReport: checked })}
            />
            <SettingRow
              icon={Megaphone}
              id="rem-marketing"
              title={tr("이벤트 및 소식")}
              description={tr("새 콘텐츠와 브랜드 소식을 받아요 (준비 중)")}
              checked={settings.marketing}
              onChange={(checked) => save({ marketing: checked })}
            />
          </ul>
        </section>

        <div className="mt-4 flex items-start gap-2.5 rounded-[1.5rem] bg-secondary/70 p-4">
          
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-[12px] leading-relaxed text-secondary-foreground">
            {tr("설정은 변경 즉시 저장돼요. 지금은 이 설정으로 알림이 울리지 않아요. 휴대폰 알람을 함께 사용해 주세요.")}</p>
        </div>
      </div>
    </div>
  )
}
