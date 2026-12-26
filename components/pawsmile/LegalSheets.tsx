'use client'

import { useEffect, useState } from 'react'
import { APP_VERSION, CONTACT_EMAIL, OPERATOR_NAME, POLICY_DATE, POLICY_PAGES_LIVE, PRIVACY_URL, TERMS_URL } from '@/lib/pawsmile/appInfo'
import { BrandMark, Wordmark } from './Brand'
import { Sheet } from './Sheet'

export type LegalKey = 'privacy' | 'terms' | 'about' | 'licenses' | null

const PRIVACY_SECTIONS = [
  {
    title: '기기 안에만 저장해요',
    body: 'PAWSMILE은 회원가입을 받지 않습니다. 보호자 닉네임과 사진, 반려견 정보, 양치 기록, 관찰 기록, 미소 사진은 모두 지금 사용 중인 기기에만 저장돼요. 양치 알림도 서버 없이 기기에서 예약해요.',
  },
  {
    title: '서버로 보내지 않아요',
    body: '입력한 내용과 사진을 PAWSMILE 서버로 전송하지 않습니다. 다른 기기와 자동으로 동기화되지도 않아요.',
  },
  {
    title: '외부 서비스를 열 때',
    body: '지도 버튼을 누르면 입력한 지역과 검색어가 네이버지도 또는 카카오맵으로 전달되고, 현 위치를 사용한 경우 네이버지도에는 약 1km 단위로 줄인 위치도 함께 전달돼요. 병원 목록의 ‘지도 보기’는 병원 이름과 주소만 네이버지도로 전달하고, ‘전화하기’는 번호가 입력된 전화 앱을 열 뿐 바로 걸지 않아요. 상담 질문 준비에서 ‘질문 들고 물어보기’를 누르면 화면에 정리된 질문(반려견 이름, 견종, 나이, 몸무게, 관찰 내용)이 ChatGPT로 전달돼요. 버튼을 누르지 않으면 전달되지 않으며, 전달된 내용은 각 서비스의 개인정보처리방침을 따릅니다.',
  },
  // 앱 빌드에는 방문 통계가 포함되지 않는다.
  ...(process.env.NEXT_PUBLIC_PAWSMILE_STATIC === '1'
    ? []
    : [
        {
          title: '웹 방문 통계',
          body: '웹 버전은 방문 통계를 확인하기 위해 Vercel Web Analytics를 사용해요. 기록과 사진은 여기에 포함되지 않습니다.',
        },
      ]),
  {
    title: '사진과 위치 권한',
    body: '사진 촬영은 기기의 카메라로 열리며, 앨범에서는 보호자가 직접 고른 사진만 불러와요. 위치 권한은 동물병원 찾기에서 ‘현 위치’를 누를 때만 선택적으로 사용해 기기 안에서 가까운 병원과의 거리를 계산하고 저장하지 않으며, 허용하지 않아도 지역을 직접 입력해 사용할 수 있어요.',
  },
  {
    title: '삭제와 백업',
    body: '기록은 설정의 데이터 관리에서 백업 파일로 내보내거나 기기에서 바로 지울 수 있어요. 앱을 삭제하면 앱 안에 저장된 기록도 함께 사라집니다. 직접 내보낸 백업 파일, 표 파일과 사진은 암호화되지 않은 채 기기에 남으니, 필요 없어지면 파일 앱에서 지워 주세요.',
  },
]

const TERMS_SECTIONS = [
  {
    title: '참고용 기록 서비스',
    body: 'PAWSMILE은 보호자가 반려견의 일상과 구강 상태를 기록하고 돌아보도록 돕는 기록 도구입니다. 의학적 진단이나 치료를 제공하지 않아요.',
  },
  {
    title: '진단은 수의사와 함께',
    body: '양치 기록, 사진, 건강 리포트는 진료를 돕는 참고 자료예요. 이상이 느껴지면 반드시 동물병원에서 진료를 받아 주세요.',
  },
  {
    title: '보호자의 선택',
    body: '반려견이 불편해하거나 통증을 보이면 촬영과 양치를 바로 멈춰 주세요. 앱의 모든 기능은 아이가 편안할 때 사용하도록 설계했습니다.',
  },
  {
    title: '데이터 보관',
    body: '기록은 보호자의 기기에 저장되므로 기기를 변경하거나 앱을 삭제하기 전에 백업 파일로 내보내 보관해 주세요.',
  },
]

function Licenses() {
  const [text, setText] = useState('불러오고 있어요…')
  useEffect(() => {
    fetch('/licenses.txt')
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error())))
      .then(setText)
      .catch(() => setText('라이선스 문서를 불러오지 못했어요. 앱을 다시 열어 확인해 주세요.'))
  }, [])
  return (
    <div className="pb-2">
      <p className="text-pretty text-[14px] leading-relaxed text-muted-foreground">
        PAWSMILE은 아래 오픈소스 소프트웨어와 글꼴을 사용해 만들었어요.
      </p>
      <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-[11px] leading-relaxed text-muted-foreground">
        {text}
      </pre>
    </div>
  )
}

export function LegalSheets({ which, onClose }: { which: LegalKey; onClose: () => void }) {
  const isAbout = which === 'about'
  const footer = [
    POLICY_DATE && `시행일 ${POLICY_DATE}`,
    OPERATOR_NAME && `운영자 ${OPERATOR_NAME}`,
    CONTACT_EMAIL && `문의 ${CONTACT_EMAIL}`,
  ]
    .filter(Boolean)
    .join(' · ')
  const sections = which === 'privacy' ? PRIVACY_SECTIONS : which === 'terms' ? TERMS_SECTIONS : []
  const title = which === 'privacy' ? '개인정보처리방침' : which === 'terms' ? '이용약관' : which === 'licenses' ? '오픈소스 라이선스' : '앱 정보'

  return (
    <Sheet open={which !== null} onClose={onClose} title={title}>
      {isAbout ? (
        <div>
          <div className="flex items-center gap-3">
            <BrandMark className="h-12 w-12 rounded-[16px]" />
            <div>
              <Wordmark className="text-[20px]" />
              <p className="mt-0.5 text-[13px] text-muted-foreground">버전 {APP_VERSION}</p>
            </div>
          </div>
          <dl className="mt-5 divide-y divide-line/80 border-t border-line/80 text-[14px]">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">기록 저장 위치</dt>
              <dd className="font-medium text-foreground">이 기기</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">회원가입</dt>
              <dd className="font-medium text-foreground">없음</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">광고·결제</dt>
              <dd className="font-medium text-foreground">없음</dd>
            </div>
          </dl>
          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
            PAWSMILE은 반려견과 더 오래 함께하기 위한 매일의 작은 양치 습관을 기록합니다.
          </p>
        </div>
      ) : which === 'licenses' ? (
        <Licenses />
      ) : (
        <div className="space-y-5 pb-2">
          {sections.map((section) => (
            <section key={section.title}>
              <h3 className="text-[15px] font-bold tracking-[-0.02em] text-foreground">{section.title}</h3>
              <p className="mt-1.5 text-pretty text-[14px] leading-relaxed text-muted-foreground">
                {section.body}
              </p>
            </section>
          ))}
          {POLICY_PAGES_LIVE ? (
            <a
              href={which === 'terms' ? TERMS_URL : PRIVACY_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="pressable inline-flex min-h-11 items-center text-[14px] font-semibold text-primary underline underline-offset-4"
            >
              웹에서 전체 내용 보기
            </a>
          ) : null}
          {footer ? (
            <p className="border-t border-line/80 pt-4 text-[12px] leading-relaxed text-muted-foreground">{footer}</p>
          ) : null}
        </div>
      )}
    </Sheet>
  )
}
