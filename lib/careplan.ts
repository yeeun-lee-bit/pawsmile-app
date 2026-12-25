import { tr } from './i18n'
import { ageParts } from './dates'

/**
 * 생애주기 구분은 2019 AAHA Canine Life Stage Guidelines의 정의를 따릅니다(DOI 10.5326/JAAHA-MS-6999).
 * 항목 문장은 같은 지침의 점검 영역을 참고해 PAWSMILE이 '기록·상담 거리'로 새로 쓴 것이며, 원문 번역이 아닙니다.
 */
export type CareStage = 'puppy' | 'young' | 'mature' | 'senior'

export const CARE_STAGES: { value: CareStage; label: string; range: string }[] = [
  { value: 'puppy', label: tr('퍼피'), range: tr('태어나서 빠른 성장이 멈출 때까지(대략 6~9개월, 견종·크기에 따라 달라요)') },
  { value: 'young', label: tr('젊은 성견'), range: tr('성장이 끝난 뒤 신체·사회적으로 성숙할 때까지(대부분 3~4살 무렵)') },
  { value: 'mature', label: tr('성숙 성견'), range: tr('성숙한 뒤부터 예상 수명의 마지막 25% 전까지') },
  { value: 'senior', label: tr('시니어'), range: tr('예상 수명의 마지막 25% 구간') },
]

/** 노령기는 예상 수명에 따라 달라 나이만으로 정하지 않고, 보호자가 수의사와 상의해 고릅니다. */
export function suggestStage(birthDate: string, now = new Date()): CareStage {
  const { months } = ageParts(birthDate, now)
  if (months < 9) return 'puppy'
  if (months < 48) return 'young'
  return 'mature'
}

export interface CareItem {
  id: string
  area: string
  text: string
  stages?: CareStage[]
}

export const CARE_ITEMS: CareItem[] = [
  { id: 'exam', area: tr('검진'), text: tr('다음 건강검진 시기를 동물병원과 정했어요') },
  { id: 'safety', area: tr('생활·안전'), text: tr('생활 환경(산책, 다른 동물, 여행, 위험 물건)을 점검했어요') },
  { id: 'zoonoses', area: tr('사람과 함께'), text: tr('손 씻기, 배변 처리 등 가족 위생 수칙을 확인했어요') },
  { id: 'behavior', area: tr('행동'), text: tr('달라진 행동이 있는지 살피고 메모했어요') },
  { id: 'nutrition', area: tr('영양'), text: tr('먹는 음식·간식·양을 기록해 상담에 가져갈 수 있어요') },
  { id: 'body', area: tr('영양'), text: tr('체중과 체형 점수(BCS)를 최근에 기록했어요') },
  { id: 'parasite', area: tr('기생충'), text: tr('거주 지역에 맞는 기생충 예방을 수의사에게 확인했어요') },
  { id: 'vaccine', area: tr('예방접종'), text: tr('접종 기록을 모으고 다음 접종 여부를 수의사에게 확인했어요') },
  { id: 'dental', area: tr('치과'), text: tr('집에서의 양치 상태와 구강 검진 시기를 확인했어요') },
  { id: 'repro', area: tr('번식'), text: tr('중성화 등 번식 관련 계획을 수의사와 상의했어요'), stages: ['puppy', 'young'] },
  { id: 'breed', area: tr('견종 특성'), text: tr('견종·크기에 따라 살펴볼 점을 수의사에게 물어봤어요') },
  { id: 'social', area: tr('행동'), text: tr('사람·소리·손길에 익숙해지는 연습 계획을 세웠어요'), stages: ['puppy'] },
  { id: 'teeth-change', area: tr('치과'), text: tr('이갈이 시기의 치아를 살펴봤어요'), stages: ['puppy'] },
  { id: 'mobility', area: tr('노화'), text: tr('걷기·일어서기·계단 오르기의 변화를 살폈어요'), stages: ['mature', 'senior'] },
  { id: 'cognition', area: tr('노화'), text: tr('수면·방향감각·상호작용의 변화를 살폈어요'), stages: ['senior'] },
  { id: 'comfort', area: tr('생활·안전'), text: tr('미끄럼 방지, 낮은 턱 등 편한 환경을 점검했어요'), stages: ['senior'] },
]

export const itemsForStage = (stage: CareStage) => CARE_ITEMS.filter((i) => !i.stages || i.stages.includes(stage))
/** 단계마다 따로 확인합니다. */
export const careKey = (stage: CareStage, id: string) => `${stage}:${id}`

export interface Source {
  title: string
  year: number
  url: string
  use: string
  license: string
}

/** 2026-12-25에 확인한 출처. 자세한 내용은 docs/research.md를 보세요. */
export const SOURCES: Source[] = [
  {
    title: '2019 AAHA Canine Life Stage Guidelines',
    year: 2019,
    url: 'https://doi.org/10.5326/JAAHA-MS-6999',
    use: tr('생애주기 구분과 점검 영역'),
    license: tr('© AAHA. 원문을 옮기지 않고 요약해 참고했어요.'),
  },
  {
    title: '2021 AAHA Nutrition and Weight Management Guidelines for Dogs and Cats',
    year: 2021,
    url: 'https://doi.org/10.5326/JAAHA-MS-7232',
    use: tr('체중·체형·식사 기록 항목'),
    license: tr('© AAHA. 원문을 옮기지 않고 요약해 참고했어요.'),
  },
  {
    title: 'WSAVA Body Condition Score (dogs, 9-point)',
    year: 2013,
    url: 'https://vmc.vet.osu.edu/sites/default/files/documents/wsava-bcs-chart-dogs-cats.pdf',
    use: tr('BCS 9단계 구간(1–3 마름, 4–5 이상적, 6–9 과체중 쪽)'),
    license: tr('© WSAVA. 도표와 그림은 싣지 않았어요.'),
  },
  {
    title: '2019 AAHA Dental Care Guidelines for Dogs and Cats',
    year: 2019,
    url: 'https://doi.org/10.5326/JAAHA-MS-6933',
    use: tr('가정 양치는 매일 해야 도움이 되며, 검진을 대신하지 않는다는 안내'),
    license: tr('© AAHA. 원문을 옮기지 않고 요약해 참고했어요.'),
  },
  {
    title: 'Weekly and Daily Tooth Brushing by Care Staff Reduces Gingivitis and Calculus in Racing Greyhounds (Animals)',
    year: 2021,
    url: 'https://doi.org/10.3390/ani11071869',
    use: tr('그레이하운드 160마리·2개월 연구: 매일 양치에서만 잇몸염이 유의하게 줄었어요'),
    license: 'CC BY 4.0',
  },
]
