'use client'

import Link from 'next/link'
import { Check, Copy, ExternalLink, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { Button, ButtonLink } from '@/components/pawsmile/Button'
import { PageHeader } from '@/components/pawsmile/PageHeader'
import { copyText } from '@/lib/pawsmile/clipboard'
import { ageLabel } from '@/lib/pawsmile/date'
import { usePawsmile } from '@/lib/pawsmile/store'
import { cn } from '@/lib/utils'

const SYMPTOMS = [
  '입 냄새가 심해졌어요',
  '잇몸에서 피가 나요',
  '치아에 갈색 얼룩이 보여요',
  '밥을 잘 안 먹어요',
  '침을 많이 흘려요',
  '얼굴이나 입 주변이 부었어요',
  '양치를 거부해요',
  '이를 갉거나 입을 자주 핥아요',
]

const PERIODS = ['오늘부터', '2~3일 전부터', '일주일 전부터', '한 달 전부터', '더 오래전부터']

export function ConsultClient() {
  const { activePet, notify } = usePawsmile()
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [period, setPeriod] = useState('')
  const [memo, setMemo] = useState('')
  const [copied, setCopied] = useState(false)

  const petLabel = activePet?.name.trim() || '우리 아이'
  const petProfile = activePet
    ? [
        activePet.breed,
        activePet.birthDate ? ageLabel(activePet.birthDate) : '',
        activePet.weightKg ? `${activePet.weightKg}kg` : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : ''

  const toggleSymptom = (symptom: string) => {
    setSymptoms((current) =>
      current.includes(symptom) ? current.filter((item) => item !== symptom) : [...current, symptom],
    )
  }

  const lines: string[] = []
  lines.push(
    petProfile
      ? `${petLabel}(${petProfile})에 대해 상담하고 싶어요.`
      : `${petLabel}에 대해 상담하고 싶어요.`,
  )
  if (symptoms.length > 0) {
    lines.push('')
    lines.push('지금 관찰되는 모습:')
    symptoms.forEach((symptom) => lines.push(`- ${symptom}`))
  }
  if (period) {
    lines.push(`- ${period} 나타났어요.`)
  }
  if (memo.trim()) {
    lines.push('')
    lines.push(`그 밖의 상황: ${memo.trim()}`)
  }
  lines.push('')
  lines.push('보호자가 집에서 확인할 수 있는 것과, 동물병원에 가야 하는 시점을 알려 주세요.')

  const question = lines.join('\n')
  const ready = symptoms.length > 0 || memo.trim().length > 0

  const handleCopy = async () => {
    const ok = await copyText(question)
    if (!ok) {
      notify('복사하지 못했어요. 질문을 길게 눌러 선택해 주세요.')
      return
    }
    setCopied(true)
    notify('상담 질문을 복사했어요.')
    window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <div className="screen-enter px-5 pb-[max(env(safe-area-inset-bottom),2rem)]">
      <PageHeader title="상담 질문 준비" backHref="/health" />

      <div className="mt-5">
        <p className="text-[12px] font-semibold tracking-[0.02em] text-primary/90">병원에 가기 전에</p>
        <h1 className="mt-1.5 text-balance font-serif text-[27px] leading-[1.38] tracking-[-0.04em] text-foreground">
          겪고 있는 일을
          <br />
          질문으로 정리해요
        </h1>
        <p className="mt-3 text-pretty text-[14px] leading-relaxed text-muted-foreground">
          아래에서 해당하는 것을 골라 주세요. 정리된 질문을 복사해 원하는 곳에서 물어볼 수 있어요.
        </p>
      </div>

      {activePet ? (
        <div className="mt-5 flex items-center gap-3 rounded-[20px] bg-sage-soft px-4 py-3">
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-semibold text-primary/90">질문에 함께 담겨요</span>
            <span className="mt-0.5 block truncate text-[15px] font-bold text-foreground">
              {petLabel}
              <span className="ml-1.5 text-[13px] font-medium text-muted-foreground">
                {petProfile}
              </span>
            </span>
          </span>
          <Link href={`/pets/edit?id=${encodeURIComponent(activePet.id)}`} className="flex min-h-11 shrink-0 items-center text-[13px] font-semibold text-primary underline-offset-2 hover:underline">
            정보 수정
          </Link>
        </div>
      ) : (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-[20px] border border-line bg-card px-4 py-3">
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            우리 아이를 등록하면 나이와 견종이 질문에 함께 담겨요.
          </p>
          <ButtonLink href="/pets/new" variant="outline" size="sm" className="shrink-0">
            등록
          </ButtonLink>
        </div>
      )}

      <section aria-labelledby="symptom-heading" className="mt-7">
        <h2 id="symptom-heading" className="text-[17px] font-bold tracking-[-0.02em] text-foreground">
          지금 관찰되는 모습
        </h2>
        <p className="mt-1 text-[13px] text-muted-foreground">여러 개를 골라도 괜찮아요.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SYMPTOMS.map((symptom) => {
            const selected = symptoms.includes(symptom)
            return (
              <button
                key={symptom}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleSymptom(symptom)}
                className={cn(
                  'pressable inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                  selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-line bg-card text-foreground',
                )}
              >
                {selected ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                {symptom}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="period-heading" className="mt-6">
        <h2 id="period-heading" className="text-[17px] font-bold tracking-[-0.02em] text-foreground">
          언제부터였나요?
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PERIODS.map((item) => {
            const selected = period === item
            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => setPeriod(selected ? '' : item)}
                className={cn(
                  'pressable min-h-11 rounded-full border px-3.5 text-[13px] font-semibold transition-colors',
                  selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-line bg-card text-muted-foreground',
                )}
              >
                {item}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="memo-heading" className="mt-6">
        <h2 id="memo-heading" className="text-[17px] font-bold tracking-[-0.02em] text-foreground">
          더 하고 싶은 이야기
        </h2>
        <label htmlFor="consult-memo" className="sr-only">
          더 하고 싶은 이야기
        </label>
        <textarea
          id="consult-memo"
          value={memo}
          onChange={(event) => setMemo(event.target.value.slice(0, 300))}
          rows={3}
          placeholder="예: 지난주부터 사료를 바꿨어요. 밥은 먹는데 물을 평소보다 많이 마셔요."
          className="mt-3 w-full resize-none rounded-[18px] border border-line bg-card px-4 py-3 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground/90 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
      </section>

      <section aria-labelledby="question-heading" className="mt-7">
        <h2 id="question-heading" className="text-[17px] font-bold tracking-[-0.02em] text-foreground">
          정리된 질문
        </h2>
        <div className="mt-3 rounded-[22px] border border-line bg-card px-4 py-4">
          <p className="whitespace-pre-line text-pretty text-[14px] leading-[1.7] text-foreground/85">
            {question}
          </p>
        </div>

        <div className="mt-3 space-y-2.5">
          <a
            href={`https://chatgpt.com/?q=${encodeURIComponent(question)}`}
            target="_blank"
            rel="noreferrer noopener"
            aria-disabled={!ready}
            onClick={(event) => {
              if (!ready) event.preventDefault()
            }}
            className={cn(
              'pressable inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[19px] bg-primary px-6 text-[16px] font-semibold text-primary-foreground shadow-[0_12px_26px_-14px_rgba(54,92,72,0.6)]',
              !ready && 'opacity-45',
            )}
          >
            <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" />
            질문 들고 물어보기
          </a>
          <Button variant="outline" size="lg" className="w-full" onClick={handleCopy}>
            {copied ? (
              <Check className="h-[18px] w-[18px] text-primary" aria-hidden="true" />
            ) : (
              <Copy className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
            {copied ? '복사했어요' : '질문 복사하기'}
          </Button>
        </div>
        <p className="mt-2.5 text-center text-pretty text-[12px] leading-relaxed text-muted-foreground">
          ‘질문 들고 물어보기’를 누르면 위 질문이 외부 AI 서비스인 ChatGPT로 전달돼요.
        </p>
        {!ready ? (
          <p className="mt-2.5 text-center text-[12px] text-muted-foreground">
            관찰되는 모습을 하나 이상 골라 주세요.
          </p>
        ) : null}
      </section>

      <div className="mt-6 flex items-start gap-2.5 rounded-[20px] bg-oat-soft px-4 py-3.5">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-pretty text-[12px] leading-relaxed text-foreground/85">
          PAWSMILE은 진단하지 않아요. 정리한 질문을 바탕으로 상담할 때는 참고만 하고, 실제 진단과
          치료는 수의사와 상의해 주세요.
        </p>
      </div>

      <ButtonLink href="/check" variant="outline" size="md" className="mt-3 w-full">
        상담 전에 미소 사진 남기기
      </ButtonLink>
    </div>
  )
}
