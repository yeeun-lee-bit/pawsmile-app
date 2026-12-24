'use client'

import { LegalPage } from '@/components/legal-page'
import { tr } from '@/lib/i18n'

const SECTIONS: [string, string][] = [
  [tr("서비스"), tr("PAWSMILE은 반려견 구강 관리 기록과 교육 콘텐츠를 제공합니다.")],
  [tr("수의학적 진단이 아닙니다"), tr("화면의 점수, 추천, 콘텐츠는 진단이나 치료를 대신하지 않습니다. 출혈, 통증, 심한 입냄새, 식욕 저하, 흔들리는 치아가 보이면 동물병원에 방문하세요.")],
  [tr("알림"), tr("현재 버전은 기기 알림을 보내지 않습니다. 예정일은 이용자가 직접 확인해 주세요.")],
  [tr("데이터 책임"), tr("기록은 기기에만 저장되므로 분실에 대비한 백업은 이용자가 해야 합니다.")],
  [tr("안전한 이용"), tr("반려견이 거부하면 억지로 양치하거나 입을 벌리지 마세요.")],
  [tr("운영자 정보"), tr("운영자명, 문의처, 시행일: 출시 전 입력 필요.")],
]

export function TermsView() {
  return <LegalPage title={tr("이용약관")} sections={SECTIONS} />
}
