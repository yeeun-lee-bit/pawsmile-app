'use client'

import { PawPrint } from 'lucide-react'
import { ButtonLink } from '@/components/pawsmile/Button'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { usePawsmile } from '@/lib/pawsmile/store'
import { PetForm } from './PetForm'

export function PetEditClient({ petId }: { petId: string }) {
  const { data, hydrated } = usePawsmile()
  const pet = data.pets.find((item) => item.id === petId) ?? null

  if (!hydrated) {
    return (
      <div className="px-5 pt-[max(env(safe-area-inset-top),0.75rem)]">
        <PageHeader title="우리 아이 정보" backHref="/ourhome" />
      </div>
    )
  }

  if (!pet) {
    return (
      <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
        <PageHeader title="우리 아이 정보" backHref="/ourhome" />
        <div className="mt-10 rounded-[24px] border border-dashed border-line bg-card/70 px-5 py-9 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-primary">
            <PawPrint className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-[16px] font-bold text-foreground">아이를 찾을 수 없어요</p>
          <p className="mx-auto mt-2 max-w-[250px] text-pretty text-[13px] leading-relaxed text-muted-foreground">
            이미 삭제되었거나 다른 기기에서 등록한 아이일 수 있어요.
          </p>
          <ButtonLink href="/ourhome" size="md" className="mt-5 w-full">
            우리집으로 가기
          </ButtonLink>
        </div>
      </div>
    )
  }

  return <PetForm pet={pet} />
}
