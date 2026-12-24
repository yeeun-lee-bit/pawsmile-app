'use client'

import { useState } from 'react'
import type { SiteLocale } from '@/lib/site/config'

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL
const FORM_URL = process.env.NEXT_PUBLIC_FEEDBACK_URL

const TEXT = {
  ko: { dog: '반려견(나이·크기 정도만)', device: '기기와 브라우저', task: '하려던 일', result: '어떤 일이 있었나요', mail: '이메일로 보내기', copy: '내용 복사', copied: '복사했어요.', failed: '복사하지 못했어요. 직접 선택해 복사해 주세요.', pending: '접수처를 준비 중이에요. 지금은 내용이 자동으로 전송되지 않아요.', form: '온라인 설문 열기' },
  en: { dog: 'Your dog (rough age and size only)', device: 'Device and browser', task: 'What you tried to do', result: 'What happened', mail: 'Send by email', copy: 'Copy text', copied: 'Copied.', failed: "Couldn't copy. Please select and copy the text.", pending: 'A submission channel is being set up. Nothing is sent automatically yet.', form: 'Open the online form' },
}
const FIELDS = ['dog', 'device', 'task', 'result'] as const

export function FeedbackForm({ locale }: { locale: SiteLocale }) {
  const t = TEXT[locale]
  const [values, setValues] = useState({ dog: '', device: '', task: '', result: '' })
  const [status, setStatus] = useState('')
  const body = FIELDS.map((key) => `${t[key]}:\n${values[key]}`).join('\n\n')
  const button = 'inline-flex h-11 items-center rounded-full border border-forest px-5 text-[13px] font-semibold'

  return (
    <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
      {FIELDS.map((key) => (
        <label key={key} className="block text-[13px] font-semibold">
          {t[key]}
          <textarea
            rows={key === 'result' ? 4 : 2}
            maxLength={800}
            value={values[key]}
            onChange={(e) => setValues({ ...values, [key]: e.target.value })}
            className="mt-1.5 block w-full rounded-xl border border-input bg-card p-3 text-[14px] font-normal"
          />
        </label>
      ))}
      <div className="flex flex-wrap gap-2">
        {EMAIL ? <a className={button} href={`mailto:${EMAIL}?subject=PAWSMILE%20feedback&body=${encodeURIComponent(body)}`}>{t.mail}</a> : null}
        <button type="button" className={button} onClick={() => navigator.clipboard.writeText(body).then(() => setStatus(t.copied), () => setStatus(t.failed))}>
          {t.copy}
        </button>
        {FORM_URL ? <a className={button} href={FORM_URL} rel="noopener noreferrer" target="_blank">{t.form}</a> : null}
      </div>
      {!EMAIL && !FORM_URL ? <p className="text-[12.5px] text-muted-foreground">{t.pending}</p> : null}
      <p role="status" className="text-[12.5px]">{status}</p>
    </form>
  )
}
