import { ButtonLink } from '@/components/pawsmile/Button'
import { Notice } from '@/components/pawsmile/Notice'

export default function NotFound() {
  return (
    <Notice title="페이지를 찾을 수 없어요" body="주소가 바뀌었거나 없는 화면이에요. 기록은 그대로 있어요.">
      <ButtonLink href="/">홈으로 가기</ButtonLink>
    </Notice>
  )
}
