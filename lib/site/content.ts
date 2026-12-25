import type { SiteLocale, SitePage } from './config'

/** 소개 페이지 문구. 실제로 동작하는 기능만 적습니다. */
export const SITE = {
  ko: {
    nav: { about: '서비스 소개', beta: '베타 테스트', feedback: '의견 보내기' },
    open: '앱 열기',
    other: 'English',
    about: {
      title: 'PAWSMILE — 반려견 구강·건강 기록 앱',
      description: '양치, 구강 사진, 체중·체형, 산책·식사·음수, 예방접종·병원 기록을 모아 수의사에게 보여줄 리포트로 정리하는 반려견 기록 앱.',
      heading: '반려견의 매일을 기록하고, 진료실에서 꺼내 보세요',
      lead: 'PAWSMILE은 보호자의 기록과 예방관리를 돕는 앱이에요. 수의학적 진단, 처방, 치료를 대신하지 않아요.',
      sections: [
        ['구강관리', '2분 양치 타이머, 4주 적응 훈련, 구강 사진 비교, 관찰 기록.'],
        ['건강 기록과 그래프', '체중, 체형 점수(BCS 1~9), 산책, 식사, 음수량을 남기고 변화를 봐요. kg/lb, km/mile, °C/°F를 고를 수 있어요.'],
        ['병원·예방접종', '방문과 접종 기록, 수의사가 알려 준 다음 예정일. 접종 종류와 일정은 앱이 정하지 않아요.'],
        ['수의사용 리포트', '30일·90일·1년 기록을 한 화면에 모아 복사·공유하거나, 웹에서 인쇄·PDF로 저장해요.'],
        ['내 기기에 저장', '계정 없이 쓰고 기록은 기기에만 저장해요. JSON 파일로 백업·복원할 수 있어요.'],
      ],
      faqTitle: '자주 묻는 질문',
      faq: [
        ['PAWSMILE이 병을 진단해 주나요?', '아니요. 기록을 돕는 앱이에요. 이상이 보이면 동물병원에 방문하세요.'],
        ['알림이 오나요?', '아직 기기 알림은 보내지 않아요.'],
        ['앱스토어에서 받을 수 있나요?', '아직 출시 전이에요. 지금은 웹에서 사용할 수 있고, 홈 화면에 추가할 수 있어요.'],
        ['산책 날씨 안내나 여행 정보가 있나요?', '아직 없어요. 신뢰할 수 있는 출처와 이용 조건을 확인한 뒤 검토할 계획이에요.'],
      ],
    },
    beta: {
      title: 'PAWSMILE 베타 테스터 모집',
      description: '반려견 기록 앱 PAWSMILE을 먼저 써 보고 의견을 줄 국내외 보호자를 찾아요.',
      heading: '베타 테스터를 찾아요',
      lead: '2주 동안 평소처럼 기록해 보고, 불편한 점을 알려 주세요. 보상은 정해진 것이 없어요.',
      sections: [
        ['참여 대상', '반려견을 돌보는 성인 보호자. 한국어 또는 영어.'],
        ['해 볼 일', '반려견 등록, 3일 이상 기록, 수의사용 리포트 만들기, 백업 내보내기.'],
        ['개인정보', '앱 기록은 운영자에게 전송되지 않아요. 의견을 보낼 때는 반려견·병원·본인을 알아볼 수 있는 정보를 빼 주세요.'],
      ],
    },
    feedback: {
      title: 'PAWSMILE 의견 보내기',
      description: 'PAWSMILE 사용 중 불편한 점과 제안을 알려 주세요.',
      heading: '의견 보내기',
      lead: '작은 불편도 큰 도움이 돼요. 긴급한 건강 문제는 여기가 아니라 동물병원에 문의하세요.',
      sections: [],
    },
  },
  en: {
    nav: { about: 'About', beta: 'Beta test', feedback: 'Feedback' },
    open: 'Open the app',
    other: '한국어',
    about: {
      title: 'PAWSMILE — Dog oral care and health record app',
      description: 'Track tooth brushing, mouth photos, weight and body condition, walks, meals, water, vaccines and vet visits, and turn them into a report for your vet.',
      heading: "Record your dog's days. Bring them to the vet visit.",
      lead: 'PAWSMILE helps dog owners keep records and stay on top of preventive care. It does not diagnose, prescribe or treat.',
      sections: [
        ['Oral care', '2-minute brushing timer, 4-week brushing training, mouth photo comparison and observation notes.'],
        ['Health log and charts', 'Log weight, body condition score (BCS 1–9), walks, meals and water and see changes. Choose kg/lb, km/mile and °C/°F.'],
        ['Vet visits and vaccines', "Keep visit and vaccine records with the next date your vet gave you. The app doesn't decide which vaccines your dog needs or when."],
        ['Report for your vet', 'Gather 30 days, 90 days or a year of records on one screen to copy or share, or print and save as PDF on the web.'],
        ['Stored on your device', 'No account needed. Records stay on your device, with JSON backup and restore.'],
      ],
      faqTitle: 'Questions',
      faq: [
        ['Does PAWSMILE diagnose problems?', 'No. It is a record-keeping app. See a vet if something seems wrong.'],
        ['Does it send reminders?', 'Not yet. It does not send device notifications.'],
        ['Is it on the app stores?', "Not yet. You can use it on the web today and add it to your home screen."],
        ['Is there weather-based walk advice or travel information?', "Not yet. We plan to look at it once we've checked reliable sources and their terms of use."],
      ],
    },
    beta: {
      title: 'Join the PAWSMILE beta',
      description: 'We are looking for dog owners anywhere to try PAWSMILE and tell us what to improve.',
      heading: 'Help us test PAWSMILE',
      lead: 'Use it as you normally would for two weeks and tell us what gets in the way. No reward is offered at this time.',
      sections: [
        ['Who', 'Adults who care for a dog, using English or Korean.'],
        ['What to try', 'Add your dog, log on at least 3 days, create a vet report and export a backup.'],
        ['Privacy', "Your app records aren't sent to us. When you send feedback, leave out anything that identifies you, your dog or your clinic."],
      ],
    },
    feedback: {
      title: 'PAWSMILE feedback',
      description: 'Tell us what was confusing or what you would like in PAWSMILE.',
      heading: 'Send feedback',
      lead: 'Small annoyances are useful. For urgent health problems, contact a veterinary clinic, not this form.',
      sections: [],
    },
  },
} satisfies Record<SiteLocale, unknown>

export const pageContent = (locale: SiteLocale, page: SitePage) => SITE[locale][page]
