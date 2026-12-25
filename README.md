<div align="center">

# PAWSMILE

### Small habits. Healthier smiles. More time together.

**반려견과 더 오래 함께하기 위한 일상 구강관리 서비스**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square)
![Status](https://img.shields.io/badge/Status-In_development-64748b?style=flat-square)

[Mobile App](https://github.com/yeeun-lee-bit/pawsmile_app) · [Web Service](https://github.com/yeeun-lee-bit/pawsmile-web) · [Developer Portfolio](https://portfolio-two-flax-79.vercel.app/)

</div>

---

## About PAWSMILE

PAWSMILE은 반려견의 양치 습관과 구강 상태를 꾸준히 기록하고 관리할 수 있도록 설계한 디지털 펫케어 프로젝트입니다. 치위생학의 예방관리 관점과 사용자 중심 소프트웨어 설계를 연결합니다.

PAWSMILE is a companion dog oral-care project designed to help pet owners build consistent brushing habits, document changes, and organize everyday care. It focuses on preventive care rather than medical diagnosis.

## Product experience

모바일 중심의 일상 기록과 구강관리 경험을 제공합니다. 현재 기본 브랜치의 웹 기반 앱과 별도로 네이티브 출시 준비가 진행 중입니다.

| Experience | Description |
| --- | --- |
| Daily care | 일상 구강관리 루틴 |
| Brushing | 양치 습관 및 기록 |
| Photo journal | 구강 사진 기록 및 변화 비교 |
| Care history | 관찰 및 진료 이력 관리 |
| Privacy | 기기 중심 데이터 저장 및 백업 |

## Engineering

- **Frontend:** Next.js · React · TypeScript · Tailwind CSS
- **Storage:** IndexedDB
- **Design:** Responsive UI · Local fonts
- **Distribution:** PWA · Native release preparation

## Developer

**Yeeun Lee** — Product planning · Digital healthcare · Frontend development

[Portfolio](https://portfolio-two-flax-79.vercel.app/) · [GitHub](https://github.com/yeeun-lee-bit)

---

## Technical documentation

반려견 구강 관리 기록 앱 (Next.js 16, React 19, TypeScript, Tailwind 4). 기록은 사용자 기기(IndexedDB)에만 저장합니다.

## 실행과 검사
```
pnpm install --frozen-lockfile
pnpm dev                                   # 개발
pnpm exec tsc --noEmit && pnpm build       # 검사와 빌드
pnpm start                                 # 빌드 결과 실행
```
글꼴(Noto Sans KR, Fraunces)은 npm 패키지로 포함되어 있어 빌드할 때 Google Fonts에 접속하지 않습니다.

## 글로벌 지원
- 한국어·영어. 기기 언어를 따르고, 첫 화면과 MY에서 바꿉니다(`lib/i18n`). 새 문구는 `tr()`로 감싸고 `pnpm check:i18n`으로 누락을 확인합니다.
- kg/lb, km/mile, °C/°F. 저장값은 항상 kg·km·℃·ml입니다. 미국 지역 기기는 lb·mile·°F가 기본입니다.
- 소개·베타·피드백: `/about` `/beta` `/feedback`, 영어는 `/en` `/en/beta` `/en/feedback`. `sitemap.xml`, `robots.txt` 포함.
- 환경 변수: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_FEEDBACK_URL`
- 문서: [연구 출처](docs/research.md) · [홍보 문구](docs/marketing.md) · [로드맵](docs/roadmap.md) · [출시 체크리스트](RELEASE_CHECKLIST.md)
- `dentipet/`, `prototype/`, `benchmark/`, 루트 `index.html`은 이전 정적 체험판이며 그대로 두었습니다.

## 배포
- **Vercel:** 저장소를 연결해 배포합니다. 보안 헤더(CSP 등)는 `next.config.mjs`에서 적용되고, 방문 통계는 Vercel에서만 로드됩니다.
- **정적 호스팅:** `STATIC_EXPORT=1 pnpm build` 후 `out/`을 올립니다. 보안 헤더는 호스팅에서 따로 설정해야 합니다.

## PWA
`app/manifest.ts`, `public/sw.js`, `public/icons/`로 구성됩니다. HTTPS에서 열면 홈 화면에 추가할 수 있고, 한 번 방문해 저장된 화면은 오프라인에서도 열립니다.
`sw.js`의 캐시 방식을 바꾸면 그 파일의 캐시 이름도 함께 올려 주세요.

## Capacitor (아직 적용하지 않음)
1. `pnpm add @capacitor/core && pnpm add -D @capacitor/cli`
2. `npx cap init PAWSMILE <앱ID> --web-dir=out`
3. `@capacitor/ios`, `@capacitor/android` 설치 후 `npx cap add ios` / `npx cap add android`
4. `STATIC_EXPORT=1 pnpm build && npx cap sync`
5. 카메라·사진 권한 설정 (iOS `Info.plist`의 `NSCameraUsageDescription` 등, Android 권한)
6. 백업 파일 저장은 Filesystem·Share 플러그인으로, 알림은 Local Notifications 플러그인으로 별도 구현

## 지원 범위와 알려진 제한
- 수의학적 진단·처방·치료를 하지 않습니다. 콘텐츠는 수의사 검토를 받지 않았습니다.
- 날씨·여행 정보, 국가별 예방접종 일정은 없습니다.
- 알림은 **보내지 않습니다.** 설정값만 저장합니다.
- 계정, 서버 동기화, 기기 간 이전은 없습니다. 이전하려면 백업 파일을 사용합니다.
- 백업 파일은 암호화되지 않습니다.
- 여러 탭에서 동시에 수정하면 마지막에 저장한 내용만 남습니다.
- 시작 화면의 "PAWSMILE 시작하기"는 기존 사용자에게도 온보딩을 엽니다. (홈 화면에 추가한 앱은 `/home`에서 시작합니다.)

검증 내용은 [TEST_RESULTS.md](./TEST_RESULTS.md)를 보세요.


---

<sub>PAWSMILE · Designed for everyday care. Not a veterinary diagnostic tool.</sub>
