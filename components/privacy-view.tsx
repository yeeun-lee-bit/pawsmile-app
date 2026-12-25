'use client'

import { LegalPage } from '@/components/legal-page'
import { tr } from '@/lib/i18n'

const SECTIONS: [string, string][] = [
  [tr("처리하는 항목"), tr("보호자 이름, 반려견 정보와 사진, 구강 사진, 양치·관찰·진료 기록(병원명, 수의사 이름, 메모 포함), 알림 설정.")],
  [tr("처리 목적과 위치"), tr("구강 관리 기록을 보여주기 위해 사용하며 이용자 기기의 브라우저 저장소(IndexedDB)에만 저장합니다. 운영자 서버로 전송하지 않습니다.")],
  [tr("접속 통계"), tr("웹 버전은 방문 통계를 위해 Vercel Web Analytics를 사용합니다. 호스팅 사업자는 접속 IP 등 일반적인 서버 로그를 처리할 수 있습니다. 앱용 정적 빌드에는 통계 도구를 넣지 않습니다.")],
  [tr("카메라와 사진"), tr("촬영하거나 선택한 사진만 저장하며 카메라 영상은 녹화하거나 전송하지 않습니다.")],
  [tr("보유와 삭제"), tr("삭제할 때까지 보관합니다. MY의 데이터 관리에서 모두 삭제할 수 있고, 브라우저의 사이트 데이터를 지워도 삭제됩니다.")],
  [tr("백업 파일"), tr("내보낸 JSON 파일은 암호화되지 않으며 사진이 포함됩니다. 보관과 공유에 주의해 주세요.")],
  [tr("문의"), tr("개인정보 보호책임자와 연락처: 출시 전 입력 필요.")],
]

export function PrivacyView() {
  return <LegalPage title={tr("개인정보처리방침")} sections={SECTIONS} />
}
