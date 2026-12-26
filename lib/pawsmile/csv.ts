import { SMILE_ANGLE_LABELS } from './labels'
import { getRecordPresentation } from './records'
import { recordsFor, sessionsFor, smilesFor } from './selectors'
import type { AppData, Pet } from './types'

// 엑셀이 수식으로 실행하지 않도록 =, +, -, @로 시작하는 글자 앞에 '를 붙인다.
const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

/** 기간 안의 기록을 표 형식(CSV)으로 만든다. 엑셀에서 한글이 깨지지 않게 BOM을 붙인다. */
export function buildCsv(data: AppData, pet: Pet | null, from: string, to: string): string {
  const id = pet?.id ?? null
  const inRange = (item: { date: string }) => item.date >= from && item.date <= to
  const rows = [
    ...sessionsFor(data, id).filter(inRange).map((item) => [item.date, item.time, '양치', item.manual ? '직접 기록' : '2분 타이머', '']),
    ...recordsFor(data, id).filter(inRange).map((item) => {
      const view = getRecordPresentation(item)
      return [item.date, item.time, view.typeLabel, view.title, view.detail]
    }),
    ...smilesFor(data, id).filter(inRange).map((item) => [item.date, item.time, '구강 사진', SMILE_ANGLE_LABELS[item.angle], item.note]),
  ].sort((a, b) => `${a[0]} ${a[1]}`.localeCompare(`${b[0]} ${b[1]}`))
  return `\uFEFF${[['날짜', '시간', '종류', '내용', '메모'], ...rows].map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`
}
