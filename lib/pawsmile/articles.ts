export type HealthCategoryId = 'oral' | 'eyes' | 'skin' | 'senior' | 'nutrition' | 'prevention'

export interface HealthCategory {
  id: HealthCategoryId
  label: string
  tabLabel: string
  description: string
}

export const HEALTH_CATEGORIES: HealthCategory[] = [
  { id: 'oral', label: '구강 건강', tabLabel: '구강', description: '매일의 양치와 입안 관찰' },
  { id: 'eyes', label: '눈 건강', tabLabel: '눈', description: '눈곱과 눈 주변의 작은 변화' },
  { id: 'skin', label: '피부 건강', tabLabel: '피부', description: '피모와 목욕, 긁는 행동까지' },
  { id: 'senior', label: '노령견 건강', tabLabel: '노령견', description: '천천히 변하는 것들을 알아차리기' },
  { id: 'nutrition', label: '영양 및 체중', tabLabel: '영양·체중', description: '한 끼와 물, 몸무게의 균형' },
  { id: 'prevention', label: '예방 관리', tabLabel: '예방', description: '검진 준비와 병원과의 소통' },
]

export interface ArticleSection {
  heading: string
  paragraphs: string[]
}

export interface ArticleSource {
  label: string
  url: string
}

export interface HealthArticle {
  slug: string
  category: HealthCategoryId
  title: string
  dek: string
  readMinutes: number
  image: string
  imageAlt: string
  sections: ArticleSection[]
  tip: string
  sources?: ArticleSource[]
  featured?: boolean
}

// 링크는 2026-12-25에 검색으로 확인한 공개 자료다. 글 내용에 대한 수의사 감수를 뜻하지 않는다.
const SOURCES = {
  avmaDental: { label: 'AVMA · Pet dental care', url: 'https://www.avma.org/petdental' },
  cornellDental: {
    label: 'Cornell Riney Canine Health Center · Dental disease and home dental care',
    url: 'https://www.vet.cornell.edu/departments/riney-canine-health-center/canine-health-information/dental-disease-and-home-dental-care',
  },
  cornellPerio: {
    label: 'Cornell Riney Canine Health Center · Periodontal disease',
    url: 'https://www.vet.cornell.edu/departments/riney-canine-health-center/canine-health-information/periodontal-disease',
  },
  merckEye: {
    label: 'Merck Veterinary Manual · Disorders of the Conjunctiva in Dogs',
    url: 'https://www.merckvetmanual.com/dog-owners/eye-disorders-of-dogs/disorders-of-the-conjunctiva-in-dogs',
  },
  merckItch: {
    label: 'Merck Veterinary Manual · Itching (Pruritus) in Dogs',
    url: 'https://www.merckvetmanual.com/dog-owners/skin-disorders-of-dogs/itching-pruritus-in-dogs',
  },
  aspcaFood: {
    label: 'ASPCA · People Foods to Avoid Feeding Your Pets',
    url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets',
  },
  aahaSenior: {
    label: 'AAHA · Recognizing Senior Pet Health Problems',
    url: 'https://www.aaha.org/resources/a-watchful-eye-recognizing-senior-pet-health-problems/',
  },
  aahaVisits: { label: 'AAHA · Why Are Regular Veterinary Visits Important?', url: 'https://www.aaha.org/resources/why-are-regular-veterinary-visits-important/' },
  avmaEmergency: {
    label: 'AVMA · 13 animal emergencies',
    url: 'https://www.avma.org/public/EmergencyCare/Pages/animal-emergencies.aspx',
  },
} satisfies Record<string, ArticleSource>

export const HEALTH_ARTICLES: HealthArticle[] = [
  {
    slug: 'two-minute-brushing-habit',
    sources: [SOURCES.cornellDental, SOURCES.avmaDental],
    category: 'oral',
    title: '매일 2분, 양치가 되는 시간',
    dek: '억지로 닦이는 시간보다, 함께 견뎌내는 작은 의식에 가깝게.',
    readMinutes: 4,
    image: '/images/health-feature.webp',
    imageAlt: '시계와 칫솔이 있는 욕실에 앉아 있는 강아지 그림',
    featured: true,
    sections: [
      {
        heading: '2분을 채우는 것보다 중요한 것',
        paragraphs: [
          '양치를 처음 시작할 때 많은 보호자가 “2분을 꼭 채워야 한다”는 생각에 부담을 느껴요. 하지만 강아지에게 양치는 한 번에 완벽하게 끝내는 일이라기보다, 입 주변을 만지고 칫솔을 견디는 연습을 매일 조금씩 쌓는 일에 가까워요.',
          '오늘 앞니만 닦았다면 그것으로 충분한 시작이에요. 다음 날에는 옆니를 조금 더, 그다음 날에는 잇몸 쪽을 살짝 건드려보는 식으로 범위를 넓혀가세요. 아이가 불편해하지 않을 때 멈추는 것이 가장 중요합니다.',
        ],
      },
      {
        heading: '하루의 같은 시간에 붙여보세요',
        paragraphs: [
          '습관은 기억보다 장소와 시간에 더 쉽게 붙어요. 산책 후 물을 마시고 난 뒤, 저녁 식사 전처럼 매일 반복되는 흐름 속에 양치를 끼워 넣어보세요. 앱의 ‘양치 시간’ 설정도 이때 활용할 수 있어요.',
          '양치가 끝나면 짧게 칭찬하고, 아이가 좋아하는 간식이나 놀이를 이어가는 것도 좋아요. 양치 도구를 꺼내는 순간부터 즐거운 일이 시작된다는 인상을 주는 것이 핵심입니다.',
        ],
      },
      {
        heading: '자주 멈춰도 괜찮아요',
        paragraphs: [
          '고개를 돌리거나 입을 꾹 다물거나, 칫솔을 피하려는 모습은 흔한 반응이에요. 그럴 때는 억지로 계속하지 말고 3일 정도 전 단계로 돌아가 입 주변 만지기부터 다시 시작해 보세요.',
          '잇몸에서 피가 나거나 냄새가 갑자기 심해지고, 밥을 먹기 불편해 보인다면 양치 문제로만 여기지 말고 수의사와 상담해 주세요. 양치는 진료를 대신하는 일이 아니라, 매일의 변화를 살펴보는 시간이에요.',
        ],
      },
    ],
    tip: '양치 직후에는 물을 많이 마시지 않게 잠시 지켜봐 주세요. 반려견 전용 치약만 사용하고, 사람용 치약은 절대 사용하지 않아요.',
  },
  {
    slug: 'why-tartar-forms',
    sources: [SOURCES.cornellPerio, SOURCES.cornellDental],
    category: 'oral',
    title: '치석은 왜 생길까요?',
    dek: '치아에 붙는 작은 막이 굳어가는 과정을 이해하면, 매일의 관찰이 쉬워져요.',
    readMinutes: 3,
    image: '/images/health-oral.webp',
    imageAlt: '칫솔을 입 가까이 대고 웃고 있는 강아지 그림',
    sections: [
      {
        heading: '치태에서 치석으로',
        paragraphs: [
          '입안에는 늘 여러 세균이 살고 있어요. 음식을 먹고 난 뒤 치아 표면에는 세균과 침이 섞인 부드러운 막이 생기는데, 이것을 치태라고 해요. 치태는 칫솔질로 닦아낼 수 있지만, 시간이 지나면서 침 속의 미네랄이 쌓이면 단단한 치석으로 변할 수 있습니다.',
          '치석은 표면이 거칠어 더 많은 치태가 달라붙기 쉬운 환경을 만들어요. 그래서 눈에 보이는 치석의 양보다, 매일 치태를 닦아내고 있는지가 구강 관리의 기본이 됩니다.',
        ],
      },
      {
        heading: '작은 견종과 노령견에게 더 신경 쓰이는 이유',
        paragraphs: [
          '소형견은 상대적으로 치아 사이가 촘촘하고 입이 작아, 같은 양의 치태라도 더 눈에 띄기 쉬워요. 노령견은 침 분비나 면역 상태가 달라지면서 입안 관리가 더 중요해질 수 있습니다.',
          '견종이나 나이만으로 치석이 생기는 정도를 단정할 수는 없어요. 다만 우리 아이의 평소 모습을 기록해 두면, “원래 이런 색이었나?”보다 “지난주와 무엇이 달라졌나?”를 알아차리기 쉬워집니다.',
        ],
      },
      {
        heading: '집에서 할 수 있는 관찰',
        paragraphs: [
          '양치할 때 앞니와 송곳니 뒤쪽을 짧게 살펴보세요. 치아 색, 치태의 정도, 잇몸 색을 기억해 두고 기록 화면의 ‘치석 관찰’과 ‘잇몸 상태’에 남겨보세요. 사진 촬영으로 같은 각도의 사진을 남기면 변화를 비교하기 더 좋아요.',
          '치석이 이미 단단하게 붙어 있다면 집에서 억지로 떼어내려 하지 마세요. 날카로운 도구나 손톱으로 긁으면 치아 표면이나 잇몸을 다칠 수 있어요. 제거가 필요하다고 느껴지면 동물병원에서 상담받는 것이 안전합니다.',
        ],
      },
    ],
    tip: '치석을 직접 떼어내려 하지 마세요. 집에서는 부드러운 칫솔과 반려견 전용 치약으로 치태를 꾸준히 닦아내는 데 집중해요.',
  },
  {
    slug: 'why-bad-breath',
    sources: [SOURCES.cornellDental, SOURCES.avmaDental],
    category: 'oral',
    title: '입 냄새가 심해지는 이유',
    dek: '냄새는 입안의 작은 변화를 가장 먼저 알려주는 신호일 수 있어요.',
    readMinutes: 3,
    image: '/images/health-oral.webp',
    imageAlt: '칫솔을 입 가까이 대고 웃고 있는 강아지 그림',
    sections: [
      {
        heading: '냄새의 흔한 출발점, 입안',
        paragraphs: [
          '강아지의 입 냄새는 대부분 입안에서 시작돼요. 치아에 쌓인 치태와 치석, 잇몸의 염증, 혀와 볼 안쪽에 남은 음식물 등이 세균과 만나면서 특유의 냄새를 만들 수 있어요.',
          '단순히 “원래 이런 냄새가 나는 아이”라고 생각하기보다, 평소와 비교해 언제부터, 얼마나 달라졌는지 살펴보는 것이 중요해요. 기록 화면의 ‘입 냄새’ 항목에 날짜별로 남겨두면 변화를 알아차리기 쉬워집니다.',
        ],
      },
      {
        heading: '입안 밖의 이유도 있어요',
        paragraphs: [
          '입 냄새가 항상 구강 문제만의 신호는 아니에요. 코나 귀의 문제, 소화기 질환, 신장이나 간 같은 내과적 질환에서도 입 냄새가 달라질 수 있어요. 냄새만으로 원인을 단정할 수는 없다는 뜻이에요.',
          '물을 갑자기 많이 마시거나 식욕이 달라지는 등 다른 변화가 함께 있다면, 구강 관리만으로 넘기지 말고 수의사와 상담해 주세요.',
        ],
      },
      {
        heading: '오늘부터 해볼 수 있는 관찰',
        paragraphs: [
          '아침에 가까이에서 냄새를 맡아보고 기록 화면에 남겨보세요. 양치할 때 잇몸 색과 출혈 여부를 함께 확인하면 더 좋아요. 같은 시간대에 확인하면 비교하기 쉽습니다.',
          '양치에는 반려견 전용 치약만 사용하고, 사람용 구강청결제나 껌은 절대 주지 마세요. 입 냄새가 갑자기 심해졌다면 동물병원에서 상담받는 것이 안전합니다.',
        ],
      },
    ],
    tip: '구토나 식욕 저하, 잇몸 출혈이 입 냄새와 함께 나타난다면 미루지 말고 병원에 방문해 주세요.',
  },
  {
    slug: 'healthy-vs-concerning-gums',
    sources: [SOURCES.cornellDental, SOURCES.cornellPerio],
    category: 'oral',
    title: '건강한 잇몸과 주의가 필요한 잇몸',
    dek: '잇몸의 색과 표면을 가끔 들여다보는 것만으로도 많은 것을 알 수 있어요.',
    readMinutes: 3,
    image: '/images/health-oral.webp',
    imageAlt: '칫솔을 입 가까이 대고 웃고 있는 강아지 그림',
    sections: [
      {
        heading: '건강한 잇몸은 분홍빛',
        paragraphs: [
          '건강한 잇몸은 대체로 분홍빛에 가깝고, 치아와 맞닿은 가장자리가 매끈하며 붓지 않은 상태예요. 견종이나 피부 색소에 따라 잇몸에 짙은 색소가 섞여 있을 수 있으니, 다른 아이와 비교하기보다 우리 아이의 평소 모습을 기억하는 것이 중요합니다.',
          '양치를 하며 입술을 살짝 들어 올렸을 때 잇몸과 치아 경계를 짧게 살펴보세요. 밝은 곳에서 보는 것이 색 변화를 알아차리기 쉽습니다.',
        ],
      },
      {
        heading: '주의가 필요한 모습',
        paragraphs: [
          '잇몸이 유난히 붉거나 부어 보이거나, 칫솔에 피가 묻어나거나, 입 냄새가 갑자기 심해졌다면 주의해서 살펴봐야 해요. 아이가 한쪽으로만 씹거나 입 주변을 자주 만지는 모습도 관찰해 볼 신호입니다.',
          '이런 모습이 보인다고 해서 보호자가 직접 진단하거나 약을 사용하면 안 돼요. 사진과 기록을 남기고 수의사와 상담해 주세요. 특히 얼굴이 붓거나 식사를 거의 하지 않는다면 빠르게 진료를 받아보는 것이 좋습니다.',
        ],
      },
      {
        heading: '집에서는 부드럽게',
        paragraphs: [
          '잇몸이 예민해 보이는 날에는 양치를 억지로 계속하지 말고, 부드러운 거즈나 반려견 전용 치약을 묻힌 손가락으로 짧게 닦아보세요. 아이가 아파하면 바로 멈추고, 편안해질 때 다시 시도합니다.',
          '평소에는 ‘잇몸 상태’를 일주일에 한 번 정도 기록해 두세요. 색과 부기, 출혈 여부를 적어두면 병원에서 경과를 설명하기 수월합니다.',
        ],
      },
    ],
    tip: '잇몸 출혈이나 부기가 2~3일 이상 이어지거나 밥을 먹기 힘들어 보이면 수의사와 상담해 주세요.',
  },
  {
    slug: 'eye-discharge-signs',
    sources: [SOURCES.merckEye],
    category: 'eyes',
    title: '눈곱의 색과 양, 이것만은 알아두세요',
    dek: '가끔 보이는 눈곱은 정상일 수 있어요. 하지만 함께 나타나는 신호를 기억해 두면 도움이 됩니다.',
    readMinutes: 3,
    image: '/images/health-eyes.webp',
    imageAlt: '맑은 눈으로 앞을 바라보는 강아지 얼굴 그림',
    sections: [
      {
        heading: '평소와 비교해 보기',
        paragraphs: [
          '강아지의 눈에서도 적은 양의 투명하거나 옅은 갈색 눈곱은 일상적으로 생길 수 있어요. 문제는 눈곱의 존재 자체보다, 평소와 비교해 양과 색, 그리고 눈 주변의 상태가 달라졌는지예요.',
          '눈을 자주 긁거나 한쪽 눈을 감고 있다면, 단순한 눈곱으로 넘기지 말고 잠깐 가까이서 살펴봐 주세요. 흰자나 눈꺼풀이 붉어졌는지, 눈이 부어 보이는지도 함께 확인합니다.',
        ],
      },
      {
        heading: '병원 상담을 고려할 신호',
        paragraphs: [
          '누런색이나 초록빛을 띠는 분비물이 계속되거나, 눈곱 때문에 눈 주변 털이 젖어 있는 경우, 한쪽 눈만 심하게 붓는 경우에는 수의사와 상담하는 것이 좋아요. 눈을 제대로 뜨지 못하거나 통증을 보이는 경우도 마찬가지입니다.',
          '사람용 안약이나 세안제를 임의로 넣지 마세요. 강아지에게 눈 자극이나 다른 문제를 만들 수 있어요. 눈 주변은 깨끗한 거즈나 부드러운 티슈로 바깥쪽부터 가볍게 닦아주는 정도가 안전합니다.',
        ],
      },
      {
        heading: '기록해 두면 좋아요',
        paragraphs: [
          '촬영 화면에서 눈 상태를 사진으로 남기고, 기록 화면에 “오른쪽 눈 눈곱이 어제보다 많음”처럼 메모해 보세요. 언제부터, 어느 쪽에, 어떤 변화가 생겼는지 정리해두면 병원에서 설명하기 훨씬 수월합니다.',
          '산책 후에는 풀씨나 먼지가 눈 주변에 묻지 않았는지 확인하는 작은 습관도 도움이 됩니다.',
        ],
      },
    ],
    tip: '눈을 긁거나 감고 있거나, 분비물 색이 변했다면 사진을 남기고 수의사와 상담해 주세요.',
  },
  {
    slug: 'after-walk-eye-check',
    sources: [SOURCES.merckEye],
    category: 'eyes',
    title: '산책 후 눈을 살펴보는 작은 습관',
    dek: '바람과 먼지가 많은 날, 돌아오는 길에 10초만 들여보세요.',
    readMinutes: 2,
    image: '/images/health-eyes.webp',
    imageAlt: '맑은 눈으로 앞을 바라보는 강아지 얼굴 그림',
    sections: [
      {
        heading: '돌아오자마자 10초',
        paragraphs: [
          '산책을 마치고 현관에 들어서면 아이의 눈 주변을 가볍게 살펴보세요. 풀씨나 작은 먼지가 눈꺼풀 가장자리에 붙어 있는 경우가 있어요. 눈을 깜빡이거나 앞발로 얼굴을 비비는 모습이 보이면 눈을 확인해 주세요.',
          '이때 눈을 손으로 직접 벌리거나 이물질을 억지로 꺼내려 하지 마세요. 이물질이 의심되면 생리식염수로 눈을 부드럽게 씻어내는 정도로 충분하며, 계속 불편해하면 병원에 방문하는 것이 안전합니다.',
        ],
      },
      {
        heading: '계절마다 다른 눈 주변 관리',
        paragraphs: [
          '봄에는 꽃가루와 풀씨가, 건조한 겨울에는 실내 난방으로 인한 건조함이 눈 주변을 불편하게 만들 수 있어요. 바람이 강한 날 산책 후에는 눈곱이 평소보다 늘었는지도 함께 살펴보세요.',
          '눈 주변 털이 길어 눈을 찌르는 경우에는 미용 시 정리해 주는 것이 좋아요. 집에서 직접 가위를 넣는 것은 눈을 다칠 위험이 있으니 피하고, 전문 미용사나 수의사와 상의해 주세요.',
        ],
      },
    ],
    tip: '산책 후 눈을 계속 비비거나 깜빡이면 수의사와 상담해요. 눈을 뜨지 못하거나 아파하면 기다리지 말고 바로 병원에 연락해 주세요.',
  },
  {
    slug: 'when-itching-needs-attention',
    sources: [SOURCES.merckItch],
    category: 'skin',
    title: '긁는 행동, 그냥 넘기지 않기',
    dek: '가끔 긁는 것은 자연스러워요. 하지만 횟수와 부위, 시간대를 기억해두면 원인을 찾는 데 도움이 됩니다.',
    readMinutes: 3,
    image: '/images/health-skin.webp',
    imageAlt: '빗 옆에서 눈을 감고 편안히 앉아 있는 강아지 그림',
    sections: [
      {
        heading: '얼마나 자주, 어디를 긁는지',
        paragraphs: [
          '강아지가 가끔 몸을 긁거나 귀를 털어내는 것은 흔한 모습이에요. 하지만 밤에 잠을 깰 정도로 긁거나, 같은 부위를 반복해서 핥고 물거나, 붉은 점이나 각질이 보인다면 가볍게 넘기지 않는 것이 좋아요.',
          '긁는 행동만으로 원인을 단정할 수는 없어요. 피부 건조, 벼룩이나 진드기, 먹이 알레르기, 환경 알레르기, 균 감염 등 여러 이유가 있을 수 있어요. 기록해둔 시간과 부위는 수의사가 원인을 좁히는 데 유용한 단서가 됩니다.',
        ],
      },
      {
        heading: '기록이 진료에 도움이 되는 이유',
        paragraphs: [
          '“자주 긁어요”보다 “저녁 산책 후 30분 동안 뒷다리와 배를 주로 핥아요”가 훨씬 구체적이에요. 기록 화면의 메모 기능에 날짜와 시간, 부위를 남기고, 사진 촬영으로 피부 상태를 같은 각도에서 찍어보세요.',
          '긁는 행동이 심해지면 피부에 상처가 생기고 2차 감염으로 이어질 수 있어요. 아이가 계속 같은 곳을 핥는다면 목욕과 빗질로 자극을 줄이고, 긁는 부위를 확인해 주세요.',
        ],
      },
      {
        heading: '집에서 피해야 할 것',
        paragraphs: [
          '사람용 연고나 알코올 소독제, 향이 강한 스프레이를 피부에 바르지 마세요. 아이가 핥아 먹을 수 있고, 오히려 피부를 자극할 수 있어요. 목욕 후에는 털을 충분히 말려 습기가 남지 않게 해 주세요.',
          '벼룩·진드기 예방약은 아이의 몸무게와 나이에 맞는 제품을 수의사와 상의해 사용하고, 다른 동물에게 쓰는 약을 나누어 주지 않도록 주의해요.',
        ],
      },
    ],
    tip: '같은 부위를 반복해서 핥거나 긁는 시간이 길어지면, 그 모습을 사진과 메모로 남겨 수의사에게 보여주세요.',
  },
  {
    slug: 'bath-and-brushing-balance',
    category: 'skin',
    title: '목욕과 빗질의 균형',
    dek: '피부를 건강하게 지키는 일은 자주 씻기는 것이 아니라, 잘 말리고 규칙적으로 빗겨주는 것에서 시작해요.',
    readMinutes: 3,
    image: '/images/health-skin.webp',
    imageAlt: '빗 옆에서 눈을 감고 편안히 앉아 있는 강아지 그림',
    sections: [
      {
        heading: '목욕은 피부 상태에 맞게',
        paragraphs: [
          '목욕 주기는 견종과 피부 상태, 생활 환경에 따라 달라요. 너무 자주 씻기면 피부의 보호막이 약해질 수 있고, 너무 오래 미루면 피부에 먼지와 기름이 쌓일 수 있어요. 평소 피부가 건조한지, 냄새가 나는지, 긁는 행동이 있는지를 함께 살펴보세요.',
          '목욕 후에는 귀와 발가락 사이, 겨드랑이까지 털을 충분히 말려주세요. 습기가 남으면 피부염이나 귀 염증의 원인이 될 수 있어요. 드라이기 바람은 뜨겁지 않게, 아이와 적당한 거리를 두고 사용합니다.',
        ],
      },
      {
        heading: '빗질은 피부를 보는 시간',
        paragraphs: [
          '빗질은 털을 고르는 일이면서 동시에 피부를 관찰하는 시간이에요. 등과 배, 귀 뒤, 겨드랑이, 발바닥 사이를 천천히 살피며 붉은 점, 각질, 혹, 상처가 없는지 확인해 보세요.',
          '엉킨 털은 무리하게 당기지 말고, 털 갈림 방지제를 활용하거나 조금씩 나누어 빗어주세요. 피부가 붉거나 아이가 아파하면 빗질을 멈추고 수의사와 상담합니다.',
        ],
      },
      {
        heading: '기록으로 관리하기',
        paragraphs: [
          '목욕한 날과 빗질한 날을 기록해두면 주기를 놓치지 않게 돼요. 목욕 후 피부색이나 긁는 행동이 달라졌다면 건강 메모에 남겨보세요. 같은 제품을 사용했을 때와 바꿨을 때를 비교하면 피부에 맞는 관리 방법을 찾기 쉬워집니다.',
        ],
      },
    ],
    tip: '목욕 후에는 털과 귀 안쪽, 발가락 사이까지 충분히 말려주세요. 젖은 털은 피부 트러블의 흔한 원인이에요.',
  },
  {
    slug: 'noticing-slow-changes',
    sources: [SOURCES.aahaSenior],
    category: 'senior',
    title: '천천히 변하는 것을 알아차리는 법',
    dek: '노령견의 변화는 갑자기 찾아오기보다, 작은 습관에서부터 시작되는 경우가 많아요.',
    readMinutes: 4,
    image: '/images/health-senior.webp',
    imageAlt: '담요를 덮고 방석에서 쉬는 노령견 그림',
    sections: [
      {
        heading: '작은 변화에 이름 붙여주기',
        paragraphs: [
          '예전보다 계단을 천천히 오르거나, 산책 중 멈춰 서는 시간이 잦아졌다면 그것도 중요한 기록이에요. “나이가 들어서 그런가 보다”라고 넘기기 전에, 언제부터 어떤 모습이 달라졌는지 적어두면 좋아요.',
          '노령견 건강 관리는 질병을 스스로 진단하는 일이 아니라, 평소와 다른 신호를 빨리 알아차리고 수의사와 상의할 수 있게 돕는 일입니다.',
        ],
      },
      {
        heading: '함께 살펴볼 다섯 가지',
        paragraphs: [
          '식욕과 물 마시는 양, 화장실 가는 횟수와 소변·대변 상태, 걷는 자세와 계단 오르내리기, 잠자는 시간과 밤에 깨는 횟수, 그리고 입 냄새나 잇몸 색이에요. 이 다섯 가지를 일주일에 한 번씩만 살펴도 좋은 관찰 습관이 됩니다.',
          '몸무게는 집에서 같은 체중계로 잴 수 있다면 기록해 두세요. 노령견은 근육량이 줄면서 몸무게 변화가 나타날 수 있어요. 체중계가 없다면 동물병원 방문 시마다 기록해도 충분합니다.',
        ],
      },
      {
        heading: '기록을 베이스라인으로',
        paragraphs: [
          '기록 화면의 통계는 “지금 내 아이의 평소 모습”을 보여줘요. 갑자기 식욕이 줄거나 몸무게가 빠르게 변했을 때, 이전 기록과 비교할 수 있는 자료가 있으면 병원에서 훨씬 구체적으로 이야기할 수 있습니다.',
          '논문이나 건강 앱의 정보는 참고용일 뿐, 아이의 상태를 진단해 주지는 않아요. 걱정되는 변화가 있다면 동물병원에서 진료를 받아보세요.',
        ],
      },
    ],
    tip: '노령견은 정기 검진 주기를 수의사와 상의해 정해보세요. 검진 전날에는 평소의 식사와 활동, 배설 모습을 메모해 가면 도움이 돼요.',
  },
  {
    slug: 'senior-oral-care',
    sources: [SOURCES.aahaSenior, SOURCES.avmaDental],
    category: 'senior',
    title: '노령견의 구강 관리',
    dek: '오래된 습관을 새로 시작할 때는 더 천천히, 더 작게 나누어요.',
    readMinutes: 3,
    image: '/images/health-senior.webp',
    imageAlt: '담요를 덮고 방석에서 쉬는 노령견 그림',
    sections: [
      {
        heading: '늙은 강아지도 양치를 시작할 수 있어요',
        paragraphs: [
          '어린 시절 양치에 익숙하지 않았던 노령견도 천천히 적응할 수 있어요. 다만 젊은 강아지보다 관절이 뻣뻣하거나 입 주변을 만지는 것을 예민하게 느낄 수 있으니, 짧고 편안한 자세부터 시작해요.',
          '입을 크게 벌리게 하지 말고, 옆에서 얼굴을 살짝 받쳐주는 자세가 편해요. 씹거나 삼키기 어려운 아이에게는 손가락 칫솔이나 물에 적신 거즈로 잇몸을 닦아주는 방법도 있어요.',
        ],
      },
      {
        heading: '아픈 곳이 숨어 있을 수 있어요',
        paragraphs: [
          '노령견은 치아나 잇몸이 아파도 참는 경우가 있어요. 밥을 천천히 먹거나, 한쪽으로만 씹거나, 입 냄새가 갑자기 심해지는 모습이 보이면 양치를 계속하기보다 먼저 수의사에게 확인받는 것이 안전합니다.',
          '치석 제거나 발치 같은 치료는 마취가 필요할 수 있어요. 나이가 들었다는 이유만으로 무조건 위험하다고 단정할 수도, 반대로 그냥 지나칠 수도 없어요. 건강 상태를 확인한 뒤 수의사와 함께 결정하는 것이 중요합니다.',
        ],
      },
      {
        heading: '하루 30초의 시작',
        paragraphs: [
          '처음에는 거즈로 앞니를 한 번 닦는 것만으로도 충분해요. 하루에 한 번, 30초를 목표로 시작하고, 아이가 편안해하면 조금씩 시간을 늘려보세요. 건강 프로그램의 ‘입 주변 만지기’ 단계도 함께 활용할 수 있습니다.',
        ],
      },
    ],
    tip: '노령견이 입을 아파하거나 밥을 거부하면 양치를 중단하고 수의사와 상담해 주세요. 통증을 참고 계속 닦지 않아요.',
  },
  {
    slug: 'measuring-each-meal',
    sources: [SOURCES.aspcaFood],
    category: 'nutrition',
    title: '한 끼의 양을 재는 습관',
    dek: '눈대중으로 담던 밥그릇에 작은 변화를 주면, 체중 관리가 훨씬 수월해져요.',
    readMinutes: 3,
    image: '/images/health-nutrition.webp',
    imageAlt: '사료 그릇과 계량컵이 놓인 식탁 뒤에서 바라보는 강아지 그림',
    sections: [
      {
        heading: '사료 봉지의 기준을 나에게 맞추기',
        paragraphs: [
          '사료 포장지에는 몸무게나 나이에 따른 권장 급여량이 적혀 있어요. 하지만 같은 몸무게라도 활동량, 중성화 여부, 근육량에 따라 필요한 양은 달라질 수 있어요. 권장량은 시작점으로 삼고, 아이의 몸 상태를 보며 수의사와 함께 조정하는 것이 좋아요.',
          '매일 같은 컵이나 저울로 한 끼를 재면 “어제보다 조금 더 줬는지”를 정확히 알 수 있어요. 간식을 줄 때도 하루 전체 섭취량에 포함해 생각해 보세요.',
        ],
      },
      {
        heading: '간식은 작게, 자주 쓰지 않기',
        paragraphs: [
          '양치 연습이나 훈련을 할 때 간식을 자주 쓰게 돼요. 작은 크기로 잘라 사용하고, 간식을 줄인 만큼 식사량을 조금 조절하거나 산책 시간을 조금 늘려보세요.',
          '사람이 먹는 음식은 강아지에게 독이 될 수 있는 것들이 있어요. 초콜릿, 포도와 건포도, 양파와 마늘, 자일리톨이 든 껌이나 사탕, 카페인 음료, 마카다미아는 주지 마세요. 아보카도도 피하는 것이 좋아요.',
        ],
      },
      {
        heading: '몸무게는 꾸준히 기록',
        paragraphs: [
          '몸무게는 한 번의 숫자보다 변화의 방향이 중요해요. 같은 시간, 같은 체중계로 재어 기록 화면에 남겨보세요. 갑자기 체중이 줄거나 늘었다면 식사량만의 문제가 아닐 수 있으니 수의사와 상담해 주세요.',
        ],
      },
    ],
    tip: '체중 변화가 빠르거나 식욕이 달라졌다면, 기록을 가지고 수의사와 상담하세요. 앱의 건강 리포트가 도움이 됩니다.',
  },
  {
    slug: 'encouraging-water-intake',
    category: 'nutrition',
    title: '물을 충분히 마시게 하는 작은 방법',
    dek: '물그릇의 위치와 청결도만 바꿔도 마시는 양이 달라질 수 있어요.',
    readMinutes: 2,
    image: '/images/health-nutrition.webp',
    imageAlt: '사료 그릇과 계량컵이 놓인 식탁 뒤에서 바라보는 강아지 그림',
    sections: [
      {
        heading: '마시기 편한 환경 만들기',
        paragraphs: [
          '아이가 자세를 무리하게 바꾸지 않고 편하게 마실 수 있는 위치에 물그릇을 놓아주세요. 식사 자리와 떨어진 조용한 곳에도 물그릇을 하나 더 놓아보세요.',
          '물은 하루에 한 번 이상 새로 채워주고, 그릇 안쪽의 미끄러운 막이 생기지 않았는지 씻어주세요. 유해한 세균이 번식하지 않도록 깨끗하게 관리하는 것이 중요합니다.',
        ],
      },
      {
        heading: '마시는 양의 변화를 살펴보기',
        paragraphs: [
          '평소보다 물을 갑자기 많이 마시거나 거의 마시지 않는다면 건강 상태의 신호일 수 있어요. 날씨나 활동량, 먹는 사료의 종류에 따라 마시는 양이 달라질 수 있으니 평소 양을 알고 있는 것이 중요합니다.',
          '물그릇에 눈금을 표시하거나 하루에 채워주는 양을 기억해두고, 변화가 며칠 이어지면 기록해 두세요. 물을 억지로 먹이거나 사람용 음료를 주지 않도록 주의해요.',
        ],
      },
    ],
    tip: '물을 갑자기 많이 마시거나 적게 마시는 기간이 이어지면 수의사와 상담하세요. 특히 구토나 설사가 함께 있다면 바로 진료가 필요할 수 있어요.',
  },
  {
    slug: 'signs-you-need-a-vet',
    sources: [SOURCES.avmaEmergency, SOURCES.avmaDental],
    category: 'prevention',
    title: '동물병원 검진이 필요한 신호',
    dek: '모든 변화가 응급은 아니에요. 하지만 미루지 말아야 할 신호를 알아두면 마음이 조금 가벼워져요.',
    readMinutes: 4,
    image: '/images/health-prevention.webp',
    imageAlt: '진료대에 앉은 강아지와 청진기, 검진 목록 그림',
    sections: [
      {
        heading: '식욕과 물, 배설의 변화',
        paragraphs: [
          '하루 이틀 밥을 덜 먹는 일은 컨디션에 따라 생길 수 있어요. 하지만 식욕이 거의 없거나, 물을 갑자기 많이 마시거나 거의 마시지 않는 날이 이어진다면 확인이 필요해요. 구토나 설사가 반복되거나, 소변이 나오지 않는 것 같다면 더 서둘러야 합니다.',
          '평소의 식사량과 배설 횟수를 기록해 두면 “어제보다 적다”를 넘어 “며칠째 어떻게 달라졌는지”를 정확하게 전달할 수 있어요. 기록 화면의 식욕과 건강 메모가 도움이 됩니다.',
        ],
      },
      {
        heading: '호흡과 움직임의 변화',
        paragraphs: [
          '숨을 쉴 때 배가 크게 오르내리거나 입을 벌리고 헐떡이는 시간이 길어지고, 누워서도 숨이 가빠 보인다면 즉시 동물병원에 연락해 주세요. 혀나 잇몸이 파랗거나 창백해 보이는 경우도 응급 신호일 수 있어요.',
          '산책을 거부하거나 계단을 오르지 못하고, 다리를 절거나 몸을 부딪히면 아파하는 모습이 보이면 관절이나 통증 문제를 확인해 볼 필요가 있어요. 갑자기 쓰러지거나 경련을 한다면 바로 진료가 필요합니다.',
        ],
      },
      {
        heading: '구강과 통증의 신호',
        paragraphs: [
          '입에서 피가 나거나 얼굴이 붓고, 침을 흘리며 밥을 씹지 못하는 모습은 구강 통증의 신호일 수 있어요. 눈곱이 갑자기 늘거나 한쪽 눈을 감고 있다면 눈도 확인해 주세요.',
          '아이가 밤에 잠을 못 이룰 정도로 낑낑대거나, 평소보다 공격적으로 변하거나, 만지면 움찔하는 모습도 통증을 표현하는 방법이에요. “성격이 변했다”기보다 몸 어딘가가 불편한 것은 아닌지 살펴봐 주세요.',
        ],
      },
      {
        heading: '응급 상황이라면',
        paragraphs: [
          '호흡 곤란, 의식 저하, 심한 출혈, 경련, 반복되는 구토와 설사, 소변이 나오지 않는 경우, 이물질을 삼킨 것이 의심되는 경우에는 집에서 지켜보지 말고 가까운 응급 동물병원에 바로 연락해 주세요. 이동 가능 여부와 응급 진료 시간을 먼저 확인하는 것이 좋습니다.',
        ],
      },
    ],
    tip: '응급 상황이라고 느껴지면 앱에서 검색하거나 기다리지 말고, 가까운 응급 동물병원에 먼저 전화해 진료 가능 여부를 확인하세요.',
  },
  {
    slug: 'what-to-ask-at-checkup',
    sources: [SOURCES.aahaVisits],
    category: 'prevention',
    title: '정기 검진, 무엇을 물어볼까요?',
    dek: '검진은 아이의 평소 기록을 가지고 가면 더 구체적인 대화를 나눌 수 있어요.',
    readMinutes: 4,
    image: '/images/health-prevention.webp',
    imageAlt: '진료대에 앉은 강아지와 청진기, 검진 목록 그림',
    sections: [
      {
        heading: '진료 전에 준비할 것',
        paragraphs: [
          '정기 검진을 앞두면 최근 몸무게 변화, 식욕과 물 마시는 양, 배설 상태, 활동량, 입 냄새나 잇몸 상태를 간단히 정리해 가세요. 앱의 건강 리포트를 출력하거나 화면으로 보여드려도 좋습니다.',
          '복용 중인 약이나 영양제가 있다면 이름과 용량을 적어가세요. 최근 병원 방문 기록이나 예방접종 일정도 함께 확인하면 불필요한 질문을 줄일 수 있어요.',
        ],
      },
      {
        heading: '이런 질문을 해보세요',
        paragraphs: [
          '“지금 몸무게가 이 아이에게 적당한가요?”, “치석이나 잇몸 상태는 어느 정도인가요?”, “예방접종과 심장사상충·외부기생충 예방 일정은 다음에 언제인가요?”, “집에서 관찰할 때 특히 무엇을 신경 쓰면 좋을까요?”처럼 구체적으로 물어보면 좋아요.',
          '진료 중에는 궁금한 것을 메모해 두었다가 마지막에 확인하세요. 이해하지 못한 내용은 다시 물어봐도 괜찮아요. 검진 결과와 앞으로의 계획을 메모해두면 다음 방문 때 큰 도움이 됩니다.',
        ],
      },
      {
        heading: '검진은 한 번으로 끝나지 않아요',
        paragraphs: [
          '아이의 나이와 건강 상태에 따라 검진 주기와 항목은 달라질 수 있어요. 수의사가 권하는 일정을 기록해두고, 그 사이에 집에서 관찰한 변화를 로그로 남겨보세요.',
          '검진 당일 아이가 긴장하지 않도록 좋아하는 담요나 장난감을 가져가는 것도 좋아요. 이동장 안에 익숙한 냄새가 나는 천을 깔아주면 조금 더 안정될 수 있습니다.',
        ],
      },
    ],
    tip: '검진 후에는 수의사가 안내한 다음 방문 시점과 주의사항을 기록 화면의 ‘병원 방문’에 남겨두세요.',
  },
  {
    slug: 'preparing-for-vet-visit',
    sources: [SOURCES.aahaVisits],
    category: 'prevention',
    title: '병원 가기 전 준비하면 좋은 것들',
    dek: '급한 마음에 모든 것을 챙기기보다, 아이의 상태를 정리하는 것부터 시작해요.',
    readMinutes: 3,
    image: '/images/health-prevention.webp',
    imageAlt: '진료대에 앉은 강아지와 청진기, 검진 목록 그림',
    sections: [
      {
        heading: '증상을 시간 순서로 적기',
        paragraphs: [
          '아이가 아파 보일 때는 “언제부터, 어떤 행동을, 얼마나 자주” 했는지 적어두는 것이 좋아요. 식욕이나 물 마시는 양, 구토나 설사 횟수, 걷는 모습, 잠자는 시간을 메모해 가면 진료에 큰 도움이 됩니다.',
          '가능하면 증상이 나타난 모습을 짧은 영상이나 사진으로 남겨두세요. 병원에서 보여주면 보호자가 말로 설명하는 것보다 정확하게 전달할 수 있어요.',
        ],
      },
      {
        heading: '이동과 대기에 대비하기',
        paragraphs: [
          '아이가 긴장하면 이동장 안에서 숨을 헐떡이거나 울 수 있어요. 평소 이동장을 집 안에 열어두고 간식을 넣어 익숙해지게 하면 도움이 됩니다. 이동 중에는 창문을 너무 크게 열지 말고 안전한 곳에 이동장을 고정해 주세요.',
          '병원 도착 후에는 다른 동물과 거리를 두고, 아이가 흥분하지 않도록 천천히 호흡을 가다듬어 주세요. 진료 전에는 수의사가 허용한 경우가 아니라면 음식을 급하게 먹이지 않도록 안내를 확인하세요.',
        ],
      },
      {
        heading: '진료 후 기록 남기기',
        paragraphs: [
          '진료를 마치면 진단명, 처방받은 약, 복용 방법, 다음 방문 날짜를 기록 화면에 남겨보세요. 헷갈리기 쉬운 복용 시간은 알람이나 메모로 보완해두면 좋아요.',
          '같은 증상이 다시 나타났을 때 이전 기록을 보여주면 의료진이 경과를 파악하기 수월합니다. 기록은 치료를 대신하지 않고, 진료를 돕는 자료로 활용해요.',
        ],
      },
    ],
    tip: '응급 상황이라고 느껴지면 앱에서 검색하지 말고, 가까운 응급 동물병원에 먼저 전화해 진료 가능 여부를 확인하세요.',
  },
]

export function getArticleBySlug(slug: string): HealthArticle | undefined {
  return HEALTH_ARTICLES.find((article) => article.slug === slug)
}

export function getCategory(id: HealthCategoryId): HealthCategory {
  return HEALTH_CATEGORIES.find((category) => category.id === id) ?? HEALTH_CATEGORIES[0]
}

export function getArticlesByCategory(id: HealthCategoryId): HealthArticle[] {
  return HEALTH_ARTICLES.filter((article) => article.category === id)
}
