# PAWSMILE 1.0.0

매일의 양치, 더 오래 함께하는 시간. 반려견의 양치 습관과 구강 관찰을 기기 안에 기록하는 앱입니다.

- 화면: Next.js(정적 내보내기) · Android: Capacitor 9 · 저장: IndexedDB(서버 없음)
- 준비물: Node.js 24 이상, pnpm / Android 빌드는 JDK 21과 Android SDK

| 하려는 일 | 명령 |
|---|---|
| 설치 | `pnpm install` |
| 개발 서버 | `pnpm dev` |
| 타입 검사 | `pnpm typecheck` |
| 앱용 빌드 + 기능 테스트 | `pnpm build:app && pnpm test:e2e` |
| Android 프로젝트 갱신 | `pnpm android:sync` |
| Android Studio로 열기 | `pnpm android:sync` 후 `android` 폴더 열기 |
| 라이선스 문서 갱신 | `pnpm licenses:update` |

출시 절차는 [RELEASE_GUIDE.md](RELEASE_GUIDE.md), 변경 내용은 [CHANGES.md](CHANGES.md), 테스트 결과는 [TEST_RESULTS.md](TEST_RESULTS.md)를 보세요.
