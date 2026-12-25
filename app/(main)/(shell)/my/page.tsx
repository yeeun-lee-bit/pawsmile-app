'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Bell, ChevronRight, Database, PawPrint, Pencil, Plus } from 'lucide-react'
import { FrameSheet } from '@/components/shell/frame-sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, PetAvatar, ScreenHeader, SectionTitle } from '@/components/ui/kit'
import { ageLabel, todayKey } from '@/lib/dates'
import { brushedOn } from '@/lib/selectors'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { tr } from '@/lib/i18n'
import { Preferences } from '@/components/preferences'

export default function MyPage() {
  const { state, actions } = useApp()
  const [editOpen, setEditOpen] = useState(false)
  const [nameDraft, setNameDraft] = useState(state.guardianName)
  const [nameError, setNameError] = useState('')
  const todayK = todayKey()

  const totalRecords =
    state.brushing.length +
    state.photos.length +
    state.observations.length +
    state.treatments.length

  const openProfile = () => {
    setNameDraft(state.guardianName)
    setNameError('')
    setEditOpen(true)
  }

  const saveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = nameDraft.trim()
    if (!trimmed) {
      setNameError(tr("보호자 이름을 입력해 주세요."))
      return
    }
    if (trimmed.length > 12) {
      setNameError(tr("이름은 12자 이내로 적어 주세요."))
      return
    }
    actions.setGuardian(trimmed)
    setEditOpen(false)
    toast.success(tr("보호자 이름을 저장했어요"))
  }

  const menuGroups = [
    {
      label: tr("반려견"),
      items: [
        {
          href: '/my/pets',
          icon: PawPrint,
          title: tr("다견 관리"),
          desc:
            state.pets.length > 0
              ? tr("{0}마리 등록됨 · 대표 반려견 설정", [state.pets.length])
              : tr("반려견을 등록해 보세요"),
        },
      ],
    },
    {
      label: tr("설정"),
      items: [
        {
          href: '/my/notifications',
          icon: Bell,
          title: tr("알림 설정"),
          desc: state.settings.brushingReminder
            ? tr("매일 {0} 양치 시간 저장됨 · 알림 준비 중", [state.settings.brushingTime])
            : tr("양치 알림이 꺼져 있어요"),
        },
        {
          href: '/my/data',
          icon: Database,
          title: tr("데이터 관리"),
          desc: tr("기록 {0}건 · 내보내기 · 초기화", [totalRecords]),
        },
      ],
    },
  ]

  return (
    <div className="anim-rise pb-8">
      
      <ScreenHeader title="우리집" eyebrow="OUR FAMILY" />

      <div className="px-5">
        
        {/* Guardian */}
        <section
          aria-label={tr("보호자 정보")}
          className="overflow-hidden rounded-[1.9rem] bg-forest p-5 text-cream shadow-[0_24px_40px_-28px_rgba(29,49,37,0.75)]"
        >
          
          <div className="flex items-center gap-4">
            
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-cream font-serif text-[26px] leading-none text-forest">
              
              {state.guardianName.slice(0, 1) || 'P'}
            </span>
            <div className="min-w-0 flex-1">
              
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-sage-300">MY FAMILY</p>
              <p className="mt-0.5 text-[21px] font-bold leading-tight tracking-tight">
                
                {state.guardianName || "우리 가족"}
              </p>
              <p className="mt-0.5 text-[12.5px] text-cream/65">
                
                {state.pets.length > 0
                  ? tr("{0}의 보호자", [state.pets.map((p) => p.name).join(', ')])
                  : tr("PAWSMILE과 함께 구강 습관을 만들어가요")}
              </p>
            </div>
            <button
              type="button"
              onClick={openProfile}
              aria-label={tr("보호자 이름 수정")}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-cream/10 text-cream ring-1 ring-cream/15 transition hover:bg-cream/20 active:scale-95"
            >
              
              <Pencil className="size-4" aria-hidden="true" />
            </button>
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
            
            <div className="rounded-2xl bg-cream/10 py-2.5">
              
              <dt className="text-[10.5px] text-cream/60">{tr("반려견")}</dt>
              <dd className="mt-0.5 text-[15px] font-bold tabular-nums">{tr("{0}마리", [state.pets.length])}</dd>
            </div>
            <div className="rounded-2xl bg-cream/10 py-2.5">
              
              <dt className="text-[10.5px] text-cream/60">{tr("총 기록")}</dt>
              <dd className="mt-0.5 text-[15px] font-bold tabular-nums">{tr("{0}건", [totalRecords])}</dd>
            </div>
            <div className="rounded-2xl bg-cream/10 py-2.5">
              
              <dt className="text-[10.5px] text-cream/60">{tr("구강 사진")}</dt>
              <dd className="mt-0.5 text-[15px] font-bold tabular-nums">{tr("{0}장", [state.photos.length])}</dd>
            </div>
          </dl>
        </section>

        {/* Pets */}
        <section className="mt-6" aria-label={tr("우리 아이들")}>
          
          <SectionTitle
            title={tr("우리 아이들")}
            eyebrow="MY PETS"
            actionLabel={tr("관리")}
            actionHref="/my/pets"
          />
          {state.pets.length > 0 ? (
            <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
              
              {state.pets.map((pet) => {
                const done = Boolean(brushedOn(state, pet.id, todayK))
                return (
                  <Link
                    key={pet.id}
                    href="/my/pets"
                    className="w-[142px] shrink-0 rounded-[1.5rem] border border-border/80 bg-card p-3.5 transition hover:border-sage-300"
                  >
                    
                    <PetAvatar pet={pet} size="lg" />
                    <p className="mt-2.5 text-[15px] font-bold leading-tight tracking-tight">
                      
                      {pet.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                      
                      {pet.breed} · {ageLabel(pet.birthDate)}
                    </p>
                    <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      
                      <span
                        className={cn(
                          'size-1.5 rounded-full',
                          done ? 'bg-primary' : 'bg-apricot',
                        )}
                        aria-hidden="true"
                      />{tr("오늘 양치")}{' '}{done ? tr("완료") : tr("전")}
                    </p>
                  </Link>
                )
              })}
              <Link
                href="/my/pets"
                className="flex w-[92px] shrink-0 flex-col items-center justify-center gap-2 rounded-[1.5rem] border border-dashed border-input text-muted-foreground transition hover:border-primary hover:text-primary"
              >
                
                <Plus className="size-5" aria-hidden="true" />
                <span className="text-[11.5px] font-medium">{tr("추가")}</span>
              </Link>
            </div>
          ) : (
            <Link
              href="/onboarding"
              className="flex items-center gap-3.5 rounded-[1.5rem] border border-dashed border-input bg-card/70 p-4 transition hover:border-primary"
            >
              
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                
                <Plus className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                
                <span className="block text-[13.5px] font-bold">{tr("첫 반려견을 등록해 보세요")}</span>
                <span className="mt-0.5 block text-[12px] text-muted-foreground">
                  {tr("나이와 고민에 맞는 관리 루틴을 만들어 드려요")}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          )}
        </section>



        {/* Menu */}
        {menuGroups.filter(group=>group.label!==tr("설정")).map((group) => (
          <section key={group.label} className="mt-6" aria-label={group.label}>
            
            <h2 className="mb-2 px-1 text-[11px] font-semibold tracking-[0.2em] text-sage-500">
              
              {group.label}
            </h2>
            <ul className="divide-y divide-border/60 overflow-hidden rounded-[1.7rem] border border-border/80 bg-card">
              
              {group.items.map((item) => (
                <li key={item.href}>
                  
                  <Link
                    href={item.href}
                    className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-background/70"
                  >
                    
                    <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                      
                      <item.icon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      
                      <span className="block text-[14px] font-bold tracking-tight">{item.title}</span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                        
                        {item.desc}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <details className="mt-6 rounded-2xl border p-4"><summary className="cursor-pointer text-sm font-semibold">앱 설정</summary><div className="mt-3 divide-y">{[{href:'/my/notifications',title:'양치 시간 설정',desc:'매일 양치할 시간 정하기'},{href:'/my/data',title:'기록 백업 및 삭제',desc:'내 기록 내보내기 또는 삭제하기'}].map(item=><Link key={item.href} href={item.href} className="block py-3"><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.desc}</p></Link>)}</div></details><div className="mt-9 flex flex-col items-center text-center">
          
          <div className="flex items-center gap-2 text-forest">
            
            <PawPrint className="size-4" strokeWidth={1.8} aria-hidden="true" />
            <span className="text-[11.5px] font-semibold tracking-[0.3em]">PAWSMILE</span>
          </div>
          <p className="mt-2 font-serif text-[15px] italic tracking-tight text-muted-foreground">
            
            Four paws, for smiles.
          </p>
          <p className="mt-3 max-w-[17rem] text-[11.5px] leading-relaxed text-muted-foreground">
            {tr("반려견의 구강 건강을 기록하는 프리미엄 펫 헬스케어 앱")}<br />{tr("버전 1.0.0")}</p>
          <p className="mt-2 flex gap-4 text-[11.5px] text-muted-foreground">
            
            <Link href="/privacy" className="underline underline-offset-2">{tr("개인정보처리방침")}</Link>
            <Link href="/terms" className="underline underline-offset-2">{tr("이용약관")}</Link>
          </p>
        </div>
      </div>

      <FrameSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={tr("보호자 이름")}
        description={tr("앱에서 불러드릴 이름이에요.")}
      >
        
        <form onSubmit={saveProfile} noValidate className="space-y-4">
          
          <Field label={tr("이름")} htmlFor="guardian-name" required error={nameError}>
            
            <Input
              id="guardian-name"
              value={nameDraft}
              onChange={(event) => {
                setNameDraft(event.target.value)
                setNameError('')
              }}
              placeholder={tr("예: 하은")}
              maxLength={20}
              autoComplete="off"
              aria-invalid={Boolean(nameError)}
            />
          </Field>
          <Button type="submit" className="h-12 w-full rounded-full text-[15px] font-semibold">
            {tr("저장하기")}</Button>
        </form>
      </FrameSheet>
    </div>
  )
}
