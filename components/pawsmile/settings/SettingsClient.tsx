'use client'

import { useRouter } from 'next/navigation'
import {
  Bell,
  ChevronRight,
  Clock,
  Code2,
  Download,
  FileText,
  Globe,
  Info,
  Mail,
  Music,
  ShieldCheck,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/pawsmile/Button'
import { LegalSheets, type LegalKey } from '@/components/pawsmile/LegalSheets'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { ConfirmSheet } from '@/components/pawsmile/Sheet'
import { Toggle } from '@/components/pawsmile/Toggle'
import { APP_VERSION, CONTACT_EMAIL, OPERATOR_NAME, SITE_URL } from '@/lib/pawsmile/appInfo'
import { formatMonthDay, formatTimeLabel } from '@/lib/pawsmile/date'
import { timeWithRo } from '@/lib/pawsmile/korean'
import { clearNativeTempFiles, isNativeApp, saveNativeFile } from '@/lib/pawsmile/native'
import { reminderPermitted, requestReminderPermission } from '@/lib/pawsmile/reminders'
import {
  backupFileName,
  lastBackupDate,
  markBackup,
  parseBackup,
  serializeBackup,
} from '@/lib/pawsmile/storage'
import { usePawsmile } from '@/lib/pawsmile/store'
import type { AppData } from '@/lib/pawsmile/types'
import { cn } from '@/lib/utils'

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="px-1 text-[13px] font-bold tracking-[-0.01em] text-primary/90">{title}</h2>
      <div className="mt-2 overflow-hidden rounded-[22px] border border-line bg-card">{children}</div>
    </section>
  )
}

function Row({
  icon,
  title,
  description,
  children,
  className,
  onClick,
  ariaLabel,
  tone = 'default',
}: {
  icon?: ReactNode
  title: string
  description?: string
  children?: ReactNode
  className?: string
  onClick?: () => void
  ariaLabel?: string
  tone?: 'default' | 'danger'
}) {
  const content = (
    <>
      {icon ? (
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            tone === 'danger' ? 'bg-clay-soft text-clay' : 'bg-muted text-primary',
          )}
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 basis-[4.5em]">
        <span
          className={cn(
            'block text-[15px] font-semibold',
            tone === 'danger' ? 'text-clay' : 'text-foreground',
          )}
        >
          {title}
        </span>
        {description ? (
          <span className="mt-0.5 block text-pretty text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </span>
        ) : null}
      </span>
      {children}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        aria-label={ariaLabel ?? title}
        onClick={onClick}
        className={cn(
          'pressable flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left',
          className,
        )}
      >
        {content}
      </button>
    )
  }

  return (
    <div className={cn('flex min-h-[64px] w-full flex-wrap items-center gap-3 px-4 py-3', className)}>
      {content}
    </div>
  )
}

export function SettingsClient() {
  const router = useRouter()
  const { data, savedData, demoMode, updateSettings, replaceAllData, resetAllData, notify } = usePawsmile()
  const [legal, setLegal] = useState<LegalKey>(null)
  const [pendingRestore, setPendingRestore] = useState<AppData | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const importRef = useRef<HTMLInputElement>(null)

  const { soundEnabled, musicEnabled, brushTime, notificationsEnabled } = data.settings
  const native = isNativeApp()
  const [permitted, setPermitted] = useState(true)
  const [backupAt, setBackupAt] = useState(lastBackupDate)
  const backupText = backupAt ? `마지막 백업 ${formatMonthDay(backupAt)}` : '아직 백업한 적이 없어요.'

  // 기기 설정에서 알림을 끄고 돌아온 경우에도 실제 상태를 보여준다.
  useEffect(() => {
    if (!native) return
    const refresh = () => void reminderPermitted().then(setPermitted)
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [native])

  /** 예시 체험 중에는 실제 기록과 알림을 건드리는 기능을 막는다. */
  const blockedInDemo = () => {
    if (demoMode) notify('예시 체험 중에는 쓸 수 없어요. 위의 끝내기를 누른 뒤 이용해 주세요.')
    return demoMode
  }

  const toggleReminder = async (next: boolean) => {
    if (blockedInDemo()) return
    if (!next) {
      updateSettings({ notificationsEnabled: false })
      notify('양치 알림을 껐어요.')
      return
    }
    const granted = await requestReminderPermission()
    setPermitted(granted)
    updateSettings({ notificationsEnabled: granted })
    notify(
      granted
        ? `매일 ${formatTimeLabel(brushTime)}에 알려드릴게요.`
        : '알림 권한이 꺼져 있어요. 기기 설정의 앱 > PAWSMILE > 알림에서 켤 수 있어요.',
    )
  }

  const handleExport = async () => {
    if (blockedInDemo()) return
    if (isNativeApp()) {
      const result = await saveNativeFile(backupFileName(), serializeBackup(savedData), 'utf8')
      if (result === 'saved' || result === 'shared') {
        markBackup()
        setBackupAt(lastBackupDate())
      }
      if (result === 'saved') notify('내 파일의 Documents > PAWSMILE 폴더에 백업을 저장했어요.')
      if (result === 'shared') notify('백업 파일을 선택한 앱으로 보냈어요.')
      if (result === 'failed') notify('백업 파일을 저장하지 못했어요. 저장 공간을 확인해 주세요.')
      return
    }
    const blob = new Blob([serializeBackup(savedData)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = backupFileName()
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    markBackup()
    setBackupAt(lastBackupDate())
    notify('백업 파일을 저장했어요.')
  }

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const text = await file.text()
      const parsed = parseBackup(text)
      if (!parsed) {
        notify('백업 파일을 읽지 못했어요. PAWSMILE에서 내보낸 파일인지 확인해 주세요.')
        return
      }
      setPendingRestore(parsed)
    } catch {
      notify('백업 파일을 읽지 못했어요. 다시 시도해 주세요.')
    }
  }

  const soundRowDescription = '양치 완료, 휠 피커 선택 등 짧은 효과음이 재생돼요.'
  const musicRowDescription = soundEnabled
    ? '앱을 사용하는 동안 잔잔한 피아노가 낮은 음량으로 흘러요.'
    : '효과음을 켜면 함께 사용할 수 있어요.'

  return (
    <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
      <PageHeader title="설정" backHref="/ourhome" />

      <div className="mt-5">
        <h1 className="font-sans font-semibold text-[26px] leading-[1.3] tracking-[-0.025em] text-foreground">
          나에게 맞게 조정해요
        </h1>
        <p className="mt-2 text-pretty text-[14px] leading-relaxed text-muted-foreground">
          양치 시간과 소리, 저장된 기록을 관리할 수 있어요.
        </p>
      </div>

      <Group title="양치">
        <Row
          icon={<Clock className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="기본 양치 시간"
          description={native ? '홈 화면과 양치 알림에 사용돼요.' : '홈의 오늘의 양치 카드에 표시돼요.'}
        >
          <label className="sr-only" htmlFor="brush-time">
            기본 양치 시간
          </label>
          <input
            id="brush-time"
            type="time"
            value={brushTime}
            onChange={(event) => {
              if (!event.target.value) return
              updateSettings({ brushTime: event.target.value })
              notify(`양치 시간을 ${timeWithRo(formatTimeLabel(event.target.value))} 바꿨어요.`)
            }}
            className="h-11 shrink-0 rounded-[14px] border border-line bg-background px-3 text-[15px] font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </Row>
        {native ? (
          <Row
            icon={<Bell className="h-[19px] w-[19px]" aria-hidden="true" />}
            title="양치 알림"
            description={
              notificationsEnabled && !permitted
                ? '기기 설정에서 알림이 꺼져 있어 울리지 않아요. 앱 > PAWSMILE > 알림에서 켜 주세요.'
                : '오늘 양치를 기록했다면 그날은 울리지 않아요. 몇 분 늦게 울릴 수 있어요.'
            }
            className="border-t border-line/80"
          >
            <Toggle
              label="양치 알림"
              checked={notificationsEnabled && permitted}
              onChange={(next) => void toggleReminder(next)}
            />
          </Row>
        ) : null}
      </Group>

      <Group title="소리">
        <Row
          icon={<Volume2 className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="효과음"
          description={soundRowDescription}
        >
          <Toggle
            label="효과음"
            checked={soundEnabled}
            onChange={(next) => {
              updateSettings({ soundEnabled: next })
              notify(next ? '효과음을 켰어요.' : '효과음을 껐어요.')
            }}
          />
        </Row>
        <Row
          className="border-t border-line/80"
          icon={<Music className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="잔잔한 음악"
          description={musicRowDescription}
        >
          <Toggle
            label="잔잔한 음악"
            checked={musicEnabled && soundEnabled}
            disabled={!soundEnabled}
            onChange={(next) => {
              updateSettings({ musicEnabled: next })
              notify(next ? '음악을 켰어요. 소리가 나는 곳에서 확인해 보세요.' : '음악을 껐어요.')
            }}
          />
        </Row>
      </Group>

      <Group title="데이터">
        <Row
          icon={<Download className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="백업 내보내기"
          description={`모든 기록과 사진을 파일 하나로 저장해요. ${backupText}`}
          onClick={() => void handleExport()}
          ariaLabel="백업 내보내기"
          className="hover:bg-muted/60"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Row>
        <Row
          icon={<Upload className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="백업 가져오기"
          description="앱이나 PAWSMILE 웹에서 내보낸 파일을 이 기기에 되돌려요."
          onClick={() => {
            if (!blockedInDemo()) importRef.current?.click()
          }}
          ariaLabel="백업 가져오기"
          className="border-t border-line/80 hover:bg-muted/60"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Row>
        <Row
          icon={<Trash2 className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="기록 모두 지우기"
          description="이 기기에 저장된 모든 기록과 사진이 삭제돼요."
          onClick={() => {
            if (!blockedInDemo()) setResetOpen(true)
          }}
          ariaLabel="기록 모두 지우기"
          tone="danger"
          className="border-t border-line/80 text-clay hover:bg-clay-soft/40"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-clay/60" aria-hidden="true" />
        </Row>
      </Group>

      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-label="백업 파일 선택"
        onChange={(event) => {
          const input = event.currentTarget
          void handleImportFile(input.files?.[0])
          input.value = ''
        }}
      />

      <Group title="정보">
        <Row
          icon={<Info className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="앱 정보"
          description={`PAWSMILE ${APP_VERSION}`}
          onClick={() => setLegal('about')}
          className="hover:bg-muted/60"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Row>
        <Row
          icon={<ShieldCheck className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="개인정보처리방침"
          onClick={() => setLegal('privacy')}
          className="border-t border-line/80 hover:bg-muted/60"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Row>
        <Row
          icon={<FileText className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="이용약관"
          onClick={() => setLegal('terms')}
          className="border-t border-line/80 hover:bg-muted/60"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Row>
        <Row
          icon={<Code2 className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="오픈소스 라이선스"
          onClick={() => setLegal('licenses')}
          className="border-t border-line/80 hover:bg-muted/60"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Row>
        <Row
          icon={<Globe className="h-[19px] w-[19px]" aria-hidden="true" />}
          title="공식 웹사이트"
          description={`만든 곳 ${OPERATOR_NAME}`}
          onClick={() => window.open(SITE_URL, '_blank', 'noopener,noreferrer')}
          className="border-t border-line/80 hover:bg-muted/60"
        >
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
        </Row>
        {CONTACT_EMAIL ? (
          <Row
            icon={<Mail className="h-[19px] w-[19px]" aria-hidden="true" />}
            title="개발자 문의"
            description={CONTACT_EMAIL}
            onClick={() => {
              notify('메일 앱을 열어요. 열리지 않으면 이 주소로 보내 주세요.')
              window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`PAWSMILE ${APP_VERSION} 문의`)}`
            }}
            className="border-t border-line/80 hover:bg-muted/60"
          >
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
          </Row>
        ) : null}
      </Group>

      <p className="mt-6 px-1 text-[12px] leading-relaxed text-muted-foreground">
        기록과 사진은 이 기기에만 저장돼요. 앱을 지우거나 기기를 바꾸면 사라지니 그 전에 백업을 내보내 주세요. 백업 파일은 암호화되지 않으니 다른 사람과 함께 쓰는 곳에는 두지 마세요.
      </p>

      <ConfirmSheet
        open={Boolean(pendingRestore)}
        onClose={() => setPendingRestore(null)}
        onConfirm={() => {
          if (!pendingRestore) return
          replaceAllData(pendingRestore)
          notify('백업을 불러왔어요.')
          setPendingRestore(null)
        }}
        title="백업을 가져올까요?"
        description={
          pendingRestore
            ? `백업에는 아이 ${pendingRestore.pets.length}명, 양치 ${pendingRestore.brushSessions.length}번, 관찰 ${pendingRestore.records.length}개, 사진 ${pendingRestore.smilePhotos.length}장이 있어요. 지금 기기에 저장된 기록은 이 내용으로 바뀌어요.`
            : undefined
        }
        confirmLabel="가져오기"
        cancelLabel="취소"
        tone="primary"
      />

      <ConfirmSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetAllData()
          if (isNativeApp()) void clearNativeTempFiles()
          notify('모든 기록을 지웠어요.')
          router.replace('/')
        }}
        title="기록을 모두 지울까요?"
        description="우리 아이 정보, 양치 기록, 관찰 기록, 사진이 모두 삭제되며 되돌릴 수 없어요."
        confirmLabel="모두 지우기"
        cancelLabel="취소"
      />

      <LegalSheets which={legal} onClose={() => setLegal(null)} />
    </div>
  )
}
