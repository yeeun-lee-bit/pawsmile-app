<div align="center">

# PAWSMILE

**A little care today, more tomorrows together.**

오늘의 작은 관리가 함께하는 내일을 만듭니다.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Local First](https://img.shields.io/badge/Architecture-Local_First-52796F?style=flat-square)

[Mobile](https://github.com/yeeun-lee-bit/pawsmile_app) · [Web](https://github.com/yeeun-lee-bit/pawsmile-web)

</div>

## Our story

반려견의 건강관리는 특별한 날이 아닌 매일의 작은 습관에서 시작됩니다.

PAWSMILE은 보건계열의 예방적 건강관리 관점과 20년간의 반려생활 경험에서 출발한 반려견 구강관리 서비스입니다. 보호자가 일상 속 변화를 기록하고, 양치 습관을 만들고, 필요한 순간에 기록을 돌아볼 수 있도록 돕습니다.

수의사, 반려견 미용사, 다양한 보호자의 관점과 의견을 폭넓게 수렴하며 발전하는 서비스를 지향합니다.

Born from a preventive health perspective and two decades of living with dogs, PAWSMILE aims to make everyday oral care easier, more consistent, and more meaningful.

## Everyday care, made simple

| Feature | Experience |
| --- | --- |
| Daily routine | 매일의 구강관리 습관 |
| Brushing journal | 양치 기록과 관리 이력 |
| Photo diary | 사진으로 살펴보는 구강 상태 변화 |
| Health records | 관찰 및 진료 기록 |
| Local-first data | 기기 중심 기록 저장과 백업 |

## Our principles

- **Prevention first** — 치료 이전에 일상적인 관리와 관찰을 중요하게 생각합니다.
- **Pet-centered design** — 반려견과 보호자 모두에게 부담이 적은 경험을 추구합니다.
- **Multiple perspectives** — 다양한 현장 전문가와 보호자의 의견을 수렴하는 것을 목표로 합니다.
- **Privacy by design** — 개인 기록은 기기 중심으로 관리합니다.

## Product & technology

모바일 중심의 PAWSMILE 프로젝트입니다. PWA를 기반으로 네이티브 앱 출시를 준비하고 있습니다.

Next.js · React · TypeScript · Tailwind CSS · IndexedDB

## Getting started

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Development status

현재 개발 및 검증 단계입니다. PAWSMILE은 수의학적 진단이나 치료를 대체하지 않으며, 전문가 검수가 완료된 의료 서비스가 아닙니다.

<details>
<summary>Technical documentation · 개발 및 배포 상세 문서</summary>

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



</details>

## Creator

[Yeeun Lee](https://github.com/yeeun-lee-bit) · [Portfolio](https://portfolio-two-flax-79.vercel.app/)

---

<div align="center"><sub>Made for dogs. Designed for the people who love them.</sub></div>
