# 출시 가이드

## 1. 확정된 값과 남은 값

| 항목 | 상태 | 위치 |
|---|---|---|
| 앱 ID | 확정 `com.lystudio.pawsmile` | `android/gradle.properties` |
| 버전 | 확정 1.0.0 (버전 코드 1) | `android/gradle.properties` |
| 운영자 | 확정 LY STUDIO | `lib/pawsmile/appInfo.ts` |
| 문의 이메일 | 확정 yy24030839@gmail.com | `lib/pawsmile/appInfo.ts` |
| 처리방침 시행일 | 'Google Play에 처음 배포한 날(비공개 테스트 포함)'로 표시. 날짜가 정해지면 교체 | `lib/pawsmile/appInfo.ts`의 `POLICY_DATE` |
| 서명 키 | 기존 업로드 키와 GitHub Secrets 사용 · 최신 빌드 서명 확인 필요 | 3절 |

날짜를 정하면 `POLICY_DATE`에 넣고 `node scripts/privacy.mjs`를 실행합니다. 앱과 `store/privacy-policy.html`에 함께 들어갑니다.

## 2. GitHub에서 빌드

1. `release/pawsmile-1.0.0` 브랜치에 push하면 **Actions > Android 빌드 (APK · AAB)** 가 실행됩니다.
2. 기능 테스트 → APK·AAB 빌드 → Android 에뮬레이터 시험 순서로 진행됩니다.
3. 끝나면 실행 결과 화면 아래 **Artifacts**에서 내려받습니다.

| 파일 묶음 | 용도 |
|---|---|
| `pawsmile-debug-apk` | 내 휴대폰에 설치해 시험 |
| `pawsmile-release-UNSIGNED` | 빌드 확인용. 설치·업로드 불가 (Secrets가 없을 때) |
| `pawsmile-release-signed` | 서명된 APK와 Google Play에 올릴 AAB (Secrets가 있을 때) |
| `test-results` | 기능 테스트 결과와 화면 사진 |
| `device-results` | 에뮬레이터 시험 결과와 화면 사진 |
| `internal-device-test-files` | 자동 시험용. 사용하지 않음 (하루 뒤 삭제) |

- 테스트용 APK는 빌드마다 서명이 달라, 새 버전을 설치하려면 이전 것을 지워야 할 수 있습니다. 지우면 기록도 사라지니 먼저 백업하세요.

## 3. 서명 키와 서명된 AAB (기존 키가 있을 때는 재생성 금지)

기존 키와 Secrets를 등록한 경우 아래 신규 생성 절차는 실행하지 않습니다. 최신 Actions의 서명 확인 결과를 기다리고 기존 업로드 키를 안전하게 백업하세요.

키나 비밀번호를 채팅, 메일, 저장소에 올리지 마세요.

**Windows**

1. 소스 ZIP을 풀고 `scripts` 폴더의 **`setup-signing.cmd`를 더블클릭**합니다. '알 수 없는 게시자' 경고가 나오면 추가 정보 > 실행을 누릅니다.
2. 화면의 8자리 코드를 브라우저에 입력해 GitHub에 로그인합니다. 설치 허용 창이 뜨면 '예'를 누릅니다.
3. 기다리면 사용자 폴더의 `pawsmile-signing` 안에 서명된 `.aab`가 생깁니다. 이 파일을 Play Console에 올립니다.
4. 같은 폴더의 `pawsmile-upload.jks`와 `pawsmile-password.txt`를 서로 다른 두 곳에 백업합니다.

스크립트가 하는 일: Java와 GitHub CLI 설치(없을 때만), 키와 임의 비밀번호 생성, Secrets 4개 등록, 빌드 다시 실행, 결과 내려받기. 이미 만든 키나 등록된 키가 있으면 새로 만들지 않습니다.

**macOS, 또는 직접 등록할 때**

1. [Adoptium](https://adoptium.net)에서 JDK 21을 설치하고 `bash scripts/create-upload-key.sh`를 실행합니다. (Windows는 `scripts\create-upload-key.ps1`)
2. `pawsmile-app` 저장소 > **Settings > Secrets and variables > Actions**에 4개를 넣습니다.

| 이름 | 값 |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `ANDROID_KEYSTORE_BASE64.txt`의 내용 전체 |
| `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD` | 정한 비밀번호 |
| `ANDROID_KEY_ALIAS` | `pawsmile` |

3. **Actions > Android 빌드 (APK · AAB)**의 가장 위 실행에서 **Re-run all jobs**를 누르고, 끝나면 `pawsmile-release-signed`를 받습니다.

## 4. 실제 휴대폰에서 확인할 것

`PHONE_CHECKLIST.md`를 따라 확인하세요.

## 5. Google Play

0. [Play Console](https://play.google.com/console/signup)에서 개발자 계정을 만듭니다. 등록비 25달러(1회), 신분 확인, 실제 Android 휴대폰 확인이 필요합니다. ([Google 안내](https://support.google.com/googleplay/android-developer/answer/6112435))
1. 앱 전용 처리방침·약관은 2026-12-26 공개 확인했고 앱 링크도 활성화했습니다. 제출 직전 다시 열리는지 확인합니다. 신규 배포 시에는 `pawsmile-web`에 `/app-privacy/`, `/app-terms/` 페이지를 더하고 배포한 뒤, 로그아웃한 브라우저에서 열어 확인합니다. 열리면 `lib/pawsmile/appInfo.ts`의 `POLICY_PAGES_LIVE`를 `true`로 바꿔 앱에도 링크를 표시합니다.
   - 웹에 올리기 어려우면 `store/privacy-policy.html`을 GitHub Pages 같은 공개 주소에 올려도 됩니다.
2. Play Console에서 앱을 만들고 `store/listing.md`의 문구와 `store/play-icon-512.png`를 사용합니다.
3. 데이터 보안·콘텐츠 등급·타겟층 설문을 작성합니다. 답변 초안은 `store/listing.md`에 있습니다.
4. 내부 테스트로 AAB를 올려 확인한 뒤 비공개 테스트를 시작합니다.
5. 2023년 11월 13일 이후 만든 **개인** 개발자 계정은 테스터 12명 이상이 14일 연속 참여해야 정식 출시를 신청할 수 있습니다. ([Google 안내](https://support.google.com/googleplay/android-developer/answer/14151465))
6. 새 파일을 올릴 때마다 `android/gradle.properties`의 `pawsmile.versionCode`를 1씩 올립니다.

Google Play의 최신 대상 API 정책을 제출 직전에 확인하세요. 이 프로젝트는 API 37을 대상으로 설정되어 있습니다. ([Google 안내](https://support.google.com/googleplay/android-developer/answer/11926878))

## 6. `main` 병합 및 기존 데이터

이 저장소의 기존 `main`은 이전 웹 앱(dentipet)이었습니다. 새 앱은 같은 주소에 배포되면 이전 저장소(IndexedDB `pawsmile`)를 읽어 자동으로 옮기고 원본은 남겨 둡니다.

- 운영 중인 웹 `pawsmile-web`은 별도 저장소이며 이 병합의 영향을 받지 않습니다.
- 이전 웹의 건강 5종·체크리스트는 화면에 모두 나타나지는 않지만 백업에는 보존됩니다.
- 이전 서비스 워커(`sw.js`)가 옛 화면을 계속 보여줄 수 있는 문제는 확인하지 못했습니다. 병합 전에 미리보기 주소가 아닌 실제 주소에서 확인해야 합니다.
- Android·iOS 앱은 새로 설치되는 앱이라 이 문제와 무관합니다.

## 7. 웹과 백업 주고받기

앱과 웹은 **자동으로 동기화되지 않습니다.** 설정의 백업 파일로만 옮길 수 있고, 가져오면 그 기기의 기록이 파일 내용으로 바뀝니다. 앱에만 있는 기록(식욕·투약·메모 등)은 웹 화면에 보이지 않지만 다시 앱으로 가져오면 남아 있습니다.

## 8. iOS

- Bundle ID `com.lystudio.pawsmile`, 버전 1.0.0(1), iPhone 전용, iOS 16 이상
- 빌드 확인: Actions > **iOS 빌드 확인 (미서명)** 을 직접 실행하거나 커밋 메시지에 `[ios]`를 넣습니다. 비공개 저장소의 macOS 실행 시간은 10배로 계산됩니다.
- 지금 만들어지는 파일은 **서명되지 않아 App Store에 올릴 수 없습니다.**

직접 할 일

1. Apple Developer Program 가입
2. App Store Connect에서 위 Bundle ID로 앱 만들기
3. Mac의 Xcode에서 `pnpm build:app && pnpm exec cap sync ios` 후 `ios/App/App.xcodeproj`를 열고 Team 선택
4. 실제 iPhone에서 촬영·앨범·위치·알림·백업 공유 확인
5. Archive 후 TestFlight에 올리기

현재 업로드에는 Xcode 26 이상과 iOS 26 SDK가 필요합니다. 2027년 4월부터는 iOS 27 SDK가 필요하므로 그 뒤에 제출한다면 Xcode 27로 빌드하세요. ([Apple 안내](https://developer.apple.com/ios/submit/))

## 9. 예상 비용

서버와 유료 API가 없어 앱 운영에 드는 정기 서버 비용은 없습니다. 개발자 계정 비용(Google Play 등록비, Apple 연간 회비)과 GitHub Actions 무료 한도는 가입 화면에서 현재 금액을 확인하세요.
