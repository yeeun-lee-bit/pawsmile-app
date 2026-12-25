import type { BrushMethod, PetStage, PhotoAngle, Severity, TreatmentType } from './types'
import { tr } from '@/lib/i18n'

export const METHOD_LABEL: Record<BrushMethod, string> = {
  finger: tr("손가락 양치"),
  gauze: tr("거즈 양치"),
  brush: tr("칫솔 양치"),
}

export const METHOD_HINT: Record<BrushMethod, string> = {
  finger: tr("손가락으로 잇몸을 부드럽게 마사지해요"),
  gauze: tr("거즈를 감은 손가락으로 앞니부터 닦아요"),
  brush: tr("칫솔로 이와 잇몸 경계를 45도로 닦아요"),
}

export const ANGLE_LABEL: Record<PhotoAngle, string> = {
  front: tr("앞니"),
  left: tr("왼쪽 어금니"),
  right: tr("오른쪽 어금니"),
  full: tr("전체 구강"),
}

export const TREATMENT_LABEL: Record<TreatmentType, string> = {
  checkup: tr("정기 검진"),
  scaling: tr("스케일링"),
  consult: tr("상담"),
  vaccine: tr("예방접종"),
  other: tr("기타 진료"),
}

export const SEVERITY_LABEL: Record<Severity, string> = {
  low: tr("낮음"),
  mid: tr("보통"),
  high: tr("높음"),
}

export const MOOD_LABEL: Record<number, string> = {
  1: tr("많이 힘들었어요"),
  2: tr("조금 힘들었어요"),
  3: tr("괜찮았어요"),
  4: tr("잘했어요"),
  5: tr("아주 좋았어요"),
}

export const CONCERNS: { id: string; label: string; hint: string }[] = [
  { id: 'bad-breath', label: tr("입냄새가 나요"), hint: tr("아침에 유독 냄새가 강해요") },
  { id: 'tartar', label: tr("치석·변색이 있어요"), hint: tr("어금니가 노랗게 보여요") },
  { id: 'gums', label: tr("잇몸이 붉어 보여요"), hint: tr("칫솔에 피가 묻기도 해요") },
  { id: 'brush-refusal', label: tr("양치를 거부해요"), hint: tr("입 주변을 만지면 피해요") },
  { id: 'new', label: tr("이제 처음 시작해요"), hint: tr("관리 습관을 새로 만들어요") },
]

export const BREEDS = [tr("말티푸"), tr("토이푸들"), tr("포메라니안"), tr("시츄"), tr("비숑프리제"), tr("믹스견")]

export const AVATAR_PRESETS = [
  '/images/pet-miru.png',
  '/images/pet-maru.png',
  '/images/hero-dog.png',
]

export const SYMPTOMS: { id: string; label: string; hint: string }[] = [
  { id: 'bad-breath', label: tr("입냄새"), hint: tr("평소보다 냄새가 강해요") },
  { id: 'tartar', label: tr("치석·변색"), hint: tr("이 표면이 노랗거나 거칠어요") },
  { id: 'gums', label: tr("잇몸 붉어짐·출혈"), hint: tr("잇몸이 빨갛거나 피가 묻어요") },
  { id: 'drool', label: tr("침 흘림"), hint: tr("자거나 깨어 있을 때 침이 많아요") },
  { id: 'eating', label: tr("식사 불편"), hint: tr("딱딱한 사료를 피하거나 한쪽으로 씹어요") },
  { id: 'none', label: tr("특이사항 없음"), hint: tr("오늘은 깨끗해 보여요") },
]

export const SYMPTOM_LABEL: Record<string, string> = Object.fromEntries(
  SYMPTOMS.map((s) => [s.id, s.label]),
)

export interface TrainingStep {
  id: number
  week: number
  title: string
  summary: string
  duration: string
  how: string[]
  tip: string
}

export const TRAINING_WEEKS: { week: number; title: string; description: string }[] = [
  { week: 1, title: tr("냄새와 손에 익숙해지기"), description: tr("입을 만지지 않고도 양치 도구를 편하게 느끼게 해요.") },
  { week: 2, title: tr("손가락으로 첫 터치"), description: tr("앞니와 잇몸을 짧게 만지며 감각을 익혀요.") },
  { week: 3, title: tr("어금니까지 넓혀가기"), description: tr("거즈로 닦는 범위를 어금니 바깥쪽까지 넓혀요.") },
  { week: 4, title: tr("2분 양치 완성"), description: tr("칫솔에 적응하고 하루 2분 루틴을 완성해요.") },
]

export const TRAINING_STEPS: TrainingStep[] = [
  {
    id: 1,
    week: 1,
    title: tr("손 냄새를 익히게 해요"),
    summary: tr("입 주변을 만지지 않고, 간식과 함께 손을 가까이 대요."),
    duration: tr("하루 1분 · 3~5회"),
    how: [
      tr("아이가 편하게 앉을 수 있는 자리를 만들어요."),
      tr("한 손에는 간식을 쥐고, 다른 손을 코 앞 10cm까지 천천히 가져가요."),
      tr("코를 대거나 냄새를 맡으면 바로 칭찬하고 간식을 줘요."),
      tr("입은 절대 열지 않아요. 이 단계의 목표는 “손은 좋은 것”이라는 기억이에요."),
    ],
    tip: tr("고개를 돌리면 더 가까이 가지 말고 그 자리에서 멈춰요. 다음 시도는 조금 더 멀리서 시작해요."),
  },
  {
    id: 2,
    week: 1,
    title: tr("입술을 살짝 들어 올려요"),
    summary: tr("손으로 앞니가 보이게만 해요. 닦지 않아도 괜찮아요."),
    duration: tr("하루 1분 · 3회"),
    how: [
      tr("간식을 계속 보여줘 관심을 유지해요."),
      tr("엄지와 검지로 윗입술을 1초만 살짝 들어요."),
      tr("들어 올리는 즉시 칭찬하고 간식을 줘요."),
      tr("3초 이상 버티면 조금 더 오래, 또는 옆니까지 살짝 보여줘요."),
    ],
    tip: tr("손의 움직임은 항상 느리게. 빠르게 다가가면 아이는 입을 닫아버려요."),
  },
  {
    id: 3,
    week: 2,
    title: tr("앞니를 손가락으로 터치해요"),
    summary: tr("손가락 끝으로 앞니를 1~2초만 가볍게 만져요."),
    duration: tr("하루 1분 · 3~5회"),
    how: [
      tr("아이를 무릎 뒤에 앉히고 손가락에 간식을 묻혀요."),
      tr("앞니 표면을 1~2초 동안 가볍게 쓸어줘요."),
      tr("바로 손을 빼고 칭찬하고 간식을 줘요."),
      tr("성공하면 어금니 쪽도 손끝으로 살짝 터치해 봐요."),
    ],
    tip: tr("손가락을 깊숙이 넣지 않아요. 앞니와 송곳니 바깥면까지만 만져요."),
  },
  {
    id: 4,
    week: 2,
    title: tr("거즈를 감은 손가락으로 닦아요"),
    summary: tr("손가락에 거즈를 감고 닦는 느낌을 익혀요. 10초부터 시작해요."),
    duration: tr("하루 1~2분 · 2~3회"),
    how: [
      tr("손가락 거즈에 아이라도 좋은 강아지 전용 치약을 살짝 묻혀요."),
      tr("앞니 바깥면을 10초만 닦아요. 앞니 → 송곳니 순서로요."),
      tr("칭찬과 함께 간식을 주고, 남은 시간은 안아주며 마무리해요."),
      tr("2~3일 반복해 30초까지 늘려요."),
    ],
    tip: tr("처음부터 30초를 채우려 하지 마세요. 짧고 즐거운 경험이 오래 갑니다."),
  },
  {
    id: 5,
    week: 3,
    title: tr("어금니 바깥쪽을 닦아요"),
    summary: tr("입꼬리를 살짝 당겨 어금니 바깥면을 원을 그리며 닦아요."),
    duration: tr("하루 2분 · 2회"),
    how: [
      tr("윗입술을 살짝 들어 올려 입꼬리 쪽 어금니를 보여요."),
      tr("거즈를 감은 손가락으로 큰 어금니 바깥면을 작은 원을 그리듯 닦아요."),
      tr("한쪽 10초, 반대쪽 10초. 치석이 잘 생기는 위치라 꼼꼼히 봐요."),
      tr("거즈에 노란빛이 묻어도 정상이에요. 너무 세게 문지르지 않아요."),
    ],
    tip: tr("잇몸에서 피가 나면 멈추고 하루 쉬어요. 며칠 뒤 더 부드럽게 다시 시작해요."),
  },
  {
    id: 6,
    week: 3,
    title: tr("앞니와 송곳니를 닦아요"),
    summary: tr("위쪽부터 아래쪽, 한 번에 20초씩 번갈아 닦아요."),
    duration: tr("하루 2분 · 2회"),
    how: [
      tr("윗니 앞니 → 윗송곳니 → 아랫니 순서로 닦아요."),
      tr("한 구간을 15~20초씩 천천히 원을 그려요."),
      tr("아이가 고개를 돌리면 멈추고, 다시 편안해질 때까지 기다려요."),
      tr("닦은 뒤에는 꼭 칭찬해요. “잘했어”라는 말에 좋은 기억을 담아요."),
    ],
    tip: tr("한 번에 한 구간만. 오늘은 윗니만, 내일은 아랫니만 잘해도 충분해요."),
  },
  {
    id: 7,
    week: 4,
    title: tr("칫솔에 익숙해져요"),
    summary: tr("칫솔을 냄새 맡게 하고, 앞니부터 20초만 닦아요."),
    duration: tr("하루 2회 · 1분"),
    how: [
      tr("초극세모 강아지 전용 칫솔에 치약을 조금 묻혀요."),
      tr("칫솔을 코 앞에 대고 냄새를 맡게 한 뒤 간식을 줘요."),
      tr("앞니 바깥면을 20초 정도만 닦고 칭찬해요."),
      tr("매일 조금씩 시간을 늘려요. 1분도 충분히 빛나는 시간이에요."),
    ],
    tip: tr("사람용 치약은 절대 사용하지 않아요. 강아지 전용 불소 무첨가 치약만 사용해요."),
  },
  {
    id: 8,
    week: 4,
    title: tr("하루 2분 양치를 완성해요"),
    summary: tr("네 구간을 30초씩, 하루 2분 양치 루틴을 완성해요."),
    duration: tr("하루 2분 · 1~2회"),
    how: [
      tr("윗니 바깥 → 윗니 안쪽 → 아랫니 바깥 → 아랫니 안쪽 순서로 30초씩."),
      tr("어금니는 칫솔을 세워 원을 그리듯 닦아요."),
      tr("끝나면 PAWSMILE 앱에 타이머로 기록하고 아이에게 칭찬을 듬뿍."),
      tr("매일 같은 시간에 닦으면 습관으로 만들기 쉬워요."),
    ],
    tip: tr("매일 못 해도 괜찮아요. 주 4일 이상이면 충분히 좋은 습관이에요."),
  },
]

export type ArticleStage = PetStage | 'all'

export interface ArticleSection {
  heading: string
  body: string
}

export interface Article {
  slug: string
  title: string
  tag: string
  stage: ArticleStage
  concerns: string[]
  minutes: number
  cover: string
  coverAlt: string
  excerpt: string
  sections: ArticleSection[]
  tip: string
  checklist: string[]
}

export const ARTICLES: Article[] = [
  {
    slug: 'first-brush',
    title: tr("양치가 처음이라면, 오늘은 입만 열어도 성공이에요"),
    tag: tr("입문 가이드"),
    stage: 'all',
    concerns: ['new', 'brush-refusal'],
    minutes: 4,
    cover: '/images/learn-gauze.png',
    coverAlt: tr("거즈를 감은 손으로 강아지 입 주변을 부드럽게 만지는 모습"),
    excerpt:
      tr("첫날부터 2분 양치를 하려고 하면 대부분의 아이가 양치를 평생 싫어하게 됩니다. 순서가 중요해요."),
    sections: [
      {
        heading: tr("첫날부터 닦지 않아도 괜찮아요"),
        body: tr("강아지가 양치를 싫어하는 이유는 대부분 통증이 아니라 낯섦 때문입니다. 손이 입에 닿는 순간을 “간식이 나오는 시간”으로 바꾸는 것이 첫 번째 목표예요. 첫 3일은 닦는 시간이 아니라 적응 시간으로 생각하세요."),
      },
      {
        heading: tr("3일은 이렇게 보내요"),
        body: tr("1일차는 간식을 쥔 손을 코 가까이에만 가져갑니다. 2일차는 윗입술을 1초만 들어 올려요. 3일차에는 앞니를 손가락 끝으로 아주 짧게 만져요. 어느 날이든 아이가 고개를 돌리면 그 자리에서 멈추는 것이 핵심입니다."),
      },
      {
        heading: tr("4일째부터는 도구를 곁들여요"),
        body: tr("손가락 거즈에 강아지 전용 치약을 살짝 묻혀 앞니 바깥면만 10초 닦아요. 잘하고 난 뒤에는 “잘했어”라는 칭찬과 간식을 함께 줍니다. 익숙해지는 데 걸리는 시간은 아이마다 달라요."),
      },
    ],
    tip: tr("아이가 하품이나 기지개를 할 때 입 주변을 1초만 스쳐도 좋은 연습이에요. 하루에 한 번, 짧게가 답이에요."),
    checklist: [
      tr("간식을 작은 크기로 10개 준비해요"),
      tr("아이를 무릎 앞에 앉히고 1분 안에 끝내요"),
      tr("고개를 돌리면 바로 멈추고 칭찬만 해요"),
    ],
  },
  {
    slug: 'brush-kit',
    title: tr("강아지 양치 도구, 무엇부터 사야 할까요?"),
    tag: tr("도구 가이드"),
    stage: 'all',
    concerns: ['new', 'tartar'],
    minutes: 3,
    cover: '/images/learn-treat.png',
    coverAlt: tr("접시 위에 놓인 강아지 칫솔과 덴탈 츄 장난감"),
    excerpt: tr("손가락 거즈, 초극세모 칫솔, 덴탈 츄. 전부 필요할까요? 아이의 적응 단계에 맞춰 하나씩 추천해요."),
    sections: [
      {
        heading: tr("처음에는 손가락 거즈 하나면 충분해요"),
        body: tr("손가락 거즈는 입 안에서 두께가 느껴지지 않고, 손가락 감각으로 압력을 조절할 수 있어요. 양치를 시작하는 첫 2주는 거즈만으로도 앞니와 송곳니 바깥면을 닦을 수 있습니다."),
      },
      {
        heading: tr("칫솔은 어금니에 필요해요"),
        body: tr("어금니 바깥쪽은 거즈로는 잘 닿지 않아요. 칫솔은 머리가 작고 극미세모인 강아지 전용 제품을 골라요. 사람용 칫솔은 머리가 커서 아이에게 불쾌감을 줍니다."),
      },
      {
        heading: tr("덴탈 츄는 양치를 “대신”하지 못해요"),
        body: tr("덴탈 츄는 씹는 동안 기계적인 마찰로 겉면 치태를 줄여주는 보조 수단이에요. 어금니 안쪽과 잇몸 경계는 닦아야만 관리가 돼요. 양치 후에 보상 간식으로 활용하는 것이 가장 좋아요."),
      },
    ],
    tip: tr("치약은 반드시 강아지 전용, 불소 무첨가 제품을 사용하세요. 사람용 치약은 위장 장애를 일으킬 수 있어요."),
    checklist: [
      tr("손가락 거즈 2~3장(2~3일마다 교체)"),
      tr("강아지 전용 초극세모 칫솔 1개"),
      tr("불소 무첨가 강아지 치약 1통"),
    ],
  },
  {
    slug: 'tartar',
    title: tr("치석은 왜 어금니 바깥쪽부터 생길까요"),
    tag: tr("구강 지식"),
    stage: 'adult',
    concerns: ['tartar'],
    minutes: 5,
    cover: '/images/oral-mid.png',
    coverAlt: tr("어금니 잇몸 경계에 옅은 치태가 보이는 강아지 구강 클로즈업"),
    excerpt: tr("치태가 굳어 치석이 되기까지는 보통 72시간. 그 사이에 가장 먼저 자리 잡는 곳이 어금니 바깥면이에요."),
    sections: [
      {
        heading: tr("72시간의 시간 차이"),
        body: tr("음식물 찌꺼기와 세균이 뭉친 치태는 부드러운 상태예요. 양치로 씻겨 나갈 수 있지만, 2~3일이 지나면 침 속 미네랄이 쌓이며 단단한 치석으로 굳어요. 그래서 “매일”이 핵심이에요."),
      },
      {
        heading: tr("어금니 바깥쪽이 먼저 변하는 이유"),
        body: tr("어금니 바깥면은 침에 잘 닿는 곳이면서도 혀와 뺨이 닦아주지 못하는 사각지대예요. 앞니는 혀가 닿아 어느 정도 자정 작용이 되지만, 어금니 바깥면은 양치가 유일한 청소 경로입니다."),
      },
      {
        heading: tr("집에서 확인하는 방법"),
        body: tr("윗입술을 살짝 들어 올려 큰 어금니를 봐요. 잇몸 경계에 노란 선이나 갈색 테두리가 보이면 치석이 시작된 신호예요. 월 1회 같은 각도로 사진을 남기면 변화를 바로 알 수 있어요."),
      },
    ],
    tip: tr("이미 단단한 치석은 칫솔로 제거되지 않아요. 잇몸이 붉거나 냄새가 심하다면 수의사 검진을 받아보세요."),
    checklist: [
      tr("오늘 어금니 바깥면을 30초 양치해요"),
      tr("같은 각도로 사진을 남겨요"),
      tr("3개월 전과 비교해 변화를 확인해요"),
    ],
  },
  {
    slug: 'bad-breath',
    title: tr("입냄새, 양치만으로 충분할까요?"),
    tag: tr("구강 지식"),
    stage: 'adult',
    concerns: ['bad-breath', 'gums'],
    minutes: 4,
    cover: '/images/oral-smile.png',
    coverAlt: tr("입을 살짝 벌리고 편안하게 웃는 듯한 크림색 강아지"),
    excerpt: tr("입냄새는 구강 문제의 가장 흔한 첫 신호예요. 하지만 양치만으로 해결되지 않는 경우도 있습니다."),
    sections: [
      {
        heading: tr("양치로 좋아지는 냄새"),
        body: tr("치태와 음식물 찌꺼기에서 나는 냄새는 꾸준한 양치로 줄어들 수 있어요. 양치 직후가 아니라 다음 날 아침 냄새로 효과를 확인해 보세요."),
      },
      {
        heading: tr("양치해도 남는 냄새의 원인"),
        body: tr("잇몸이 붉고 피가 나거나, 어금니에 단단한 치석이 있다면 냄새의 원인이 염증이에요. 이 경우 양치는 악화를 늦출 뿐, 이미 생긴 염증을 없애지는 못합니다. 수의사의 구강 검진이 필요해요."),
      },
      {
        heading: tr("진료가 필요한 신호"),
        body: tr("한쪽으로만 씹기, 침 흘림, 밥 먹다 멈추는 행동, 잇몸 출혈이 함께 나타난다면 치주 질환이 진행되고 있을 수 있어요. PAWSMILE 관찰 기록에 증상을 남겨 진료 때 보여주세요."),
      },
    ],
    tip: tr("식사 후 물을 많이 마시게 하고, 2주 동안 아침 냄새를 기록해 보세요. 기록은 수의사 진료에 큰 도움이 돼요."),
    checklist: [
      tr("아침 첫 입냄새를 확인해요"),
      tr("잇몸 색을 사진으로 남겨요"),
      tr("2주 동안 관찰 기록을 이어가요"),
    ],
  },
  {
    slug: 'reverse-days',
    title: tr("양치를 거부할 때, 3일 역행법"),
    tag: tr("행동 케어"),
    stage: 'all',
    concerns: ['brush-refusal', 'new'],
    minutes: 4,
    cover: '/images/pet-miru.png',
    coverAlt: tr("크림색 담요 위에 엎드려 편안하게 쉬는 크림색 강아지"),
    excerpt: tr("양치를 거부하는 아이에게는 앞으로 가는 것보다 한 단계 뒤로 돌아가는 용기가 필요해요."),
    sections: [
      {
        heading: tr("거부는 “학습”된 반응이에요"),
        body: tr("한 번이라도 입을 억지로 벌리고 닦았다면 아이는 손이 다가오는 것만으로도 긴장해요. 이때 더 강하게 잡으면 공포가 굳어요. 반대로 한 단계 쉬운 행동에서 성공을 반복하면 긴장이 풀립니다."),
      },
      {
        heading: tr("3일 역행법"),
        body: tr("1일차는 아이가 현재 편하게 받아들이는 단계보다 한 단계 쉬운 행동만 3회 해요. 2일차에는 같은 행동을 1초 길게. 3일차에는 성공률을 보고 원래 단계로 돌아갑니다. 훈련 프로그램의 이전 단계가 기준이 돼요."),
      },
      {
        heading: tr("성공의 기준을 낮춰요"),
        body: tr("“이를 다 닦았다”가 아니라 “손이 입 근처에 왔는데 고개를 돌리지 않았다”를 성공으로 기록하세요. 작은 성공을 매일 쌓는 것이 2분 양치로 이어져요."),
      },
    ],
    tip: tr("칭찬은 행동 직후 1초 안에. 간식은 작게, 하루 10개 이하로 나눠 주세요."),
    checklist: [
      tr("지금 아이가 편한 단계가 몇 단계인지 확인해요"),
      tr("오늘은 한 단계 쉬운 행동만 3회 연습해요"),
      tr("성공 직후 바로 칭찬해요"),
    ],
  },
  {
    slug: 'senior-care',
    title: tr("노령견 구강 관리, 기준을 바꿔야 할 때"),
    tag: tr("노령견 케어"),
    stage: 'senior',
    concerns: ['gums', 'tartar', 'bad-breath'],
    minutes: 4,
    cover: '/images/oral-after.png',
    coverAlt: tr("잇몸이 건강한 분홍빛이고 이가 깨끗한 강아지 구강 클로즈업"),
    excerpt: tr("7살이 넘으면 잇몸이 약해지고, 양치의 강도와 진료 주기가 달라져야 해요."),
    sections: [
      {
        heading: tr("부드럽게, 더 자주"),
        body: tr("노령견은 잇몸이 얇아져 조금만 세게 닦아도 출혈이 생겨요. 횟수는 하루 1~2회로 유지하되, 손가락 거즈로 압력을 낮추고 한 구간을 10초 이내로 짧게 닦아요."),
      },
      {
        heading: tr("마취 전 검진이 먼저예요"),
        body: tr("스케일링은 마취가 필요하므로 노령견은 심장·신장·혈액 검사를 먼저 받아요. 6개월마다 구강 검진을 받고, 검진 결과를 PAWSMILE 진료 이력에 남겨두면 다음 진료 계획을 세우기 쉬워요."),
      },
      {
        heading: tr("먹는 방법도 챙겨요"),
        body: tr("딱딱한 사료를 씹기 힘들어하면 사료를 물에 불리거나 습식으로 바꿔요. 먹는 양이 줄거나 입에서 피가 나면 그날 기록을 남기고 진료를 예약하세요."),
      },
    ],
    tip: tr("노령견에게는 “오늘 한 것”보다 “오늘 아프지 않았는지”가 더 중요해요. 관찰 기록을 매일 짧게 남겨 보세요."),
    checklist: [
      tr("양치 압력을 낮추고 10초씩 나눠요"),
      tr("사료를 불려 먹을 수 있게 해요"),
      tr("6개월마다 구강 검진 일정을 잡아요"),
    ],
  },
]

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug)
}

/** Ordered content for a pet: matching stage and concerns first. */
export function recommendArticles(stage: PetStage, concerns: string[], limit = 3): Article[] {
  const scored = ARTICLES.map((article, index) => {
    let score = 0
    if (article.stage === stage) score += 3
    else if (article.stage === 'all') score += 1
    else score -= 3
    if (article.concerns.some((c) => concerns.includes(c))) score += 4
    return { article, score, index }
  })
  return scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((s) => s.article)
}

export function trainingWeek(stepId: number) {
  return TRAINING_WEEKS.find((w) => w.week === TRAINING_STEPS.find((s) => s.id === stepId)?.week)
}
