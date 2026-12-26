<div align="center">

<img src="public/icon.svg" width="108" alt="PAWSMILE icon" />

# PAWSMILE

**A little care today, more tomorrows together.**  
매일의 양치, 더 오래 함께하는 시간.

[앱 체험](https://pawsmile-app-test-three.vercel.app/) · [공식 웹사이트](https://pawsmile-web.pages.dev/) · [개인정보처리방침](https://pawsmile-web.pages.dev/app-privacy/) · [이용약관](https://pawsmile-web.pages.dev/app-terms/)

</div>

## About

PAWSMILE(포우스마일)은 반려견의 양치 습관과 일상 건강 관찰을 돕는 모바일 중심의 기록 서비스입니다. 치위생 및 보건 분야의 배경과 반려생활 경험을 바탕으로, 보호자가 일상 관리를 꾸준히 이어갈 수 있도록 설계했습니다.

## Features

| 기능 | 설명 |
|---|---|
| 홈 · 스마일 가든 | 2분 양치 타이머, 원터치 기록, 양치 시간 변경, 달성률 |
| 기록 | 구강 상태·체중·식욕·진료·메모, 달력·통계·검색, CSV 내보내기 |
| 촬영 | 부위별 구강 사진 저장·비교, 촬영 품질 안내 |
| 건강 | 카테고리별 관리 글, 양치 적응 프로그램, 상담 질문 준비 |
| 동물병원 찾기 | 공공데이터 5,515개 등록 병원, 위치/지역 검색, 거리·이름·주소순, 반경·병원명·주소·전화 가능 필터 |
| 전화 · 지도 | 완전한 전화번호는 기기의 전화 앱으로 연결, 네이버지도·카카오맵 검색 |
| 우리집 | 반려견 여러 마리, 사진·캐릭터·사진 없음 선택, 보호자 사진·닉네임 |
| 설정 | 양치 알림, 백업 내보내기·가져오기, 이용약관과 처리방침 |

병원 진료 분야 필터는 병원 상호명에 있는 키워드에 기반하며, 실제 전문 진료 및 운영 시간은 병원에 확인해야 합니다. 위치 기반 거리는 대략적인 직선 거리입니다.

## Privacy & data

- 회원가입과 서버 데이터베이스 없이 기기의 IndexedDB에 사진·기록·설정을 저장합니다.
- 앱 삭제, 브라우저 데이터 삭제, 기기 변경 전에는 백업을 내보내세요. 앱과 웹은 자동 동기화되지 않습니다.
- 위치는 병원 검색을 선택할 때만 이용합니다. 외부 지도·상담 화면은 사용자가 직접 열 때 연결됩니다.
- PAWSMILE은 수의학적 진단, 처방 또는 치료 서비스를 제공하지 않습니다.

## Technology

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Capacitor 9 · IndexedDB

| 개발 작업 | 명령 |
|---|---|
| 설치 | `pnpm install --frozen-lockfile` |
| 개발 서버 | `pnpm dev` |
| 타입 검사 | `pnpm typecheck` |
| 앱 빌드 및 기능 검증 | `pnpm build:app && pnpm test:e2e` |
| Android 프로젝트 갱신 | `pnpm android:sync` |
| iOS 프로젝트 갱신 | `pnpm build:app && pnpm exec cap sync ios` |

Node.js 24+, pnpm, Android 빌드에는 JDK 21 및 Android SDK가 필요합니다.

## Release

- 앱 ID: `com.lystudio.pawsmile` · 버전: 1.0.0 (versionCode 1)
- Android: Google Play 제출 준비 중. 최신 서명 APK/AAB 및 테스트 결과는 [Actions](https://github.com/yeeun-lee-bit/pawsmile-app/actions)에서 확인하세요.
- Google Play 개발자 인증, 실제 기기 점검, 비공개 테스트 및 출시 승인은 별도 절차입니다. 아직 정식 출시되었다는 의미는 아닙니다.
- iOS: 미서명 빌드 검증용. App Store 출시 전 별도 서명·심사가 필요합니다.

[개발 문서](docs/DEVELOPMENT.md) · [출시 가이드](RELEASE_GUIDE.md) · [기기 점검](PHONE_CHECKLIST.md) · [변경 기록](CHANGES.md) · [검증 기록](TEST_RESULTS.md) · [알려진 한계](KNOWN_ISSUES.md)

## Creator

[Yeeun Lee](https://github.com/yeeun-lee-bit) · [Portfolio](https://portfolio-two-flax-79.vercel.app/)

<div align="center"><sub>Made for dogs. Designed for the people who love them.</sub></div>
