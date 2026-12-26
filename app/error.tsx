'use client'

import { Button } from '@/components/pawsmile/Button'
import { Notice } from '@/components/pawsmile/Notice'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Notice title="화면을 여는 중 문제가 생겼어요" body="저장된 기록은 그대로 있어요. 다시 시도하거나 홈으로 돌아가 주세요.">
      <Button onClick={reset}>다시 시도</Button>
      {/* 오류 난 상태를 버리도록 홈은 새로 연다. */}
      <Button variant="secondary" onClick={() => window.location.replace('/')}>
        홈으로 가기
      </Button>
    </Notice>
  )
}
