# 개발 및 배포

현재 앱은 Next.js 16, React 19, TypeScript, Tailwind CSS 4, Capacitor 9를 사용합니다. 앱과 웹 체험은 같은 화면 코드를 사용하며 기기 내부 IndexedDB에 기록합니다.

## 실행과 검사

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm build:app
pnpm test:e2e
```

Android: `pnpm android:sync` 이후 Android Studio에서 android 폴더를 열거나 GitHub Actions로 빌드합니다. iOS: `pnpm build:app && pnpm exec cap sync ios`.

## 배포

- 앱 체험: [Vercel](https://pawsmile-app-test-three.vercel.app/)
- 공식 사이트는 별도 pawsmile-web 저장소에서 운영됩니다.
- main과 release 브랜치에 push하면 Android Actions가 동작합니다. 업로드 키는 기존 Secrets로 관리하며 키/비밀번호는 커밋하지 않습니다.
- 서명 및 실제 기기 검증 후 Play Console에 올립니다. [출시 가이드](../RELEASE_GUIDE.md)를 참조하세요.

## 저장 및 제한

- IndexedDB 기반 기록, 사진, 설정. 기기 간 자동 동기화 없음.
- 백업은 암호화되지 않음. 앱 삭제·기기 변경 전에 백업 필요.
- 여러 탭에서 동시에 수정하면 마지막 저장이 앞선 변경을 덮어쓸 수 있음.
- 실제 병원 운영시간/전문 진료 정보는 병원 확인 필요. 전화 연결과 GPS는 실제 Android 기기에서 확인 필요.
- 수의학적 진단·치료 서비스를 제공하지 않음.

기존 개발 문서는 main 백업 브랜치에 보존됩니다. [검증 기록](../TEST_RESULTS.md) · [알려진 한계](../KNOWN_ISSUES.md).
