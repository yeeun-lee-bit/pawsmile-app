# 출시 가이드

## 1. 확정된 값과 남은 값

| 항목 | 상태 | 위치 |
|---|---|---|
| 앱 ID | 확정 `com.lystudio.pawsmile` | `android/gradle.properties` |
| 버전 | 확정 1.0.0 (버전 코드 1) | `android/gradle.properties` |
| 문의 이메일 | **미정.** 앱에는 표시하지 않음 | `lib/pawsmile/appInfo.ts`의 `CONTACT_EMAIL` |
| 운영자 이름 | **미정** | `store/privacy-policy.html` |
| 처리방침 시행일 | 앱에는 원본의 2026년 1월 1일. **게시일로 변경 필요** | `components/pawsmile/LegalSheets.tsx`, `store/privacy-policy.html` |

이메일을 `CONTACT_EMAIL`에 넣으면 설정의 '개발자 문의'와 처리방침에 자동으로 나타납니다.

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

## 3. 서명 키와 Secrets

키는 **내 컴퓨터에서 한 번만** 만들고, 파일과 비밀번호를 안전한 곳에 따로 보관하세요. 저장소에 올리지 마세요.

```bash
keytool -genkeypair -v -keystore pawsmile-upload.jks -alias pawsmile -keyalg RSA -keysize 4096 -validity 10000
```

파일을 글자로 바꿉니다.

```bash
# macOS
base64 -i pawsmile-upload.jks | pbcopy
```
```powershell
# Windows PowerShell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("pawsmile-upload.jks")) | Set-Clipboard
```

저장소 **Settings > Secrets and variables > Actions > New repository secret**에 4개를 등록합니다.

| 이름 | 값 |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | 위에서 복사한 글자 전체 |
| `ANDROID_KEYSTORE_PASSWORD` | 키 저장소 비밀번호 |
| `ANDROID_KEY_ALIAS` | `pawsmile` |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 (따로 정하지 않았다면 저장소 비밀번호와 동일) |

## 4. 실제 휴대폰에서 확인할 것

자동 테스트로는 확인할 수 없는 항목입니다. 비공개 테스트 전에 모두 확인하세요.

- [ ] 설치 후 실행, 상태 표시줄·하단 버튼과 화면이 겹치지 않음
- [ ] 촬영 버튼으로 카메라 앱이 열리고, 찍은 사진이 미리보기에 바른 방향으로 나옴
- [ ] 다시 찍기, 카메라에서 취소, 앨범 선택
- [ ] 양치 알림 켜기 → 몇 분 뒤 시간으로 설정 → 앱을 닫은 상태에서 울림 → 눌러서 양치 화면 열림
- [ ] 알림 권한 거부 후 안내, 휴대폰 재시작 후에도 알림 유지
- [ ] 2분 양치 중 화면이 꺼지지 않고 완료 진동·소리가 남
- [ ] 뒤로 가기: 시트 닫기 → 이전 화면 → 홈에서 앱 내려놓기
- [ ] 백업 내보내기 후 `내 파일 > Documents > PAWSMILE`에 파일이 있고, 다시 가져와짐
- [ ] 사진 저장, 리포트 공유, 질문 복사
- [ ] 우리 동네 현 위치 허용·거부, 네이버지도·카카오맵에서 해당 지역이 나옴
- [ ] 비행기 모드에서 기록·촬영·조회
- [ ] 입력 중 키보드가 입력칸과 저장 버튼을 가리지 않음
- [ ] 앱을 강제 종료하고 다시 열어도 기록 유지, 새 버전을 덮어 설치해도 기록 유지
- [ ] Android 8~10 기기가 있다면 백업이 공유 화면으로 대체되는지 확인

## 5. Google Play

1. 처리방침을 누구나 볼 수 있는 주소에 게시합니다. `store/privacy-policy.html`의 `[ ]` 빈칸을 채워 사용하세요.
2. Play Console에서 앱을 만들고 `store/listing.md`의 문구와 `store/play-icon-512.png`를 사용합니다.
3. 데이터 보안·콘텐츠 등급·타겟층 설문을 작성합니다. 답변 초안은 `store/listing.md`에 있습니다.
4. 내부 테스트로 AAB를 올려 확인한 뒤 비공개 테스트를 시작합니다.
5. 2023년 11월 13일 이후 만든 **개인** 개발자 계정은 테스터 12명 이상이 14일 연속 참여해야 정식 출시를 신청할 수 있습니다. ([Google 안내](https://support.google.com/googleplay/android-developer/answer/14151465))
6. 새 파일을 올릴 때마다 `android/gradle.properties`의 `pawsmile.versionCode`를 1씩 올립니다.

새 앱은 Android 16(API 36) 이상을 대상으로 해야 하며, 이 프로젝트는 API 37로 설정되어 있습니다. ([Google 안내](https://support.google.com/googleplay/android-developer/answer/11926878))

## 6. `main` 병합 전에 해결할 것

지금 `main`(dentipet.vercel.app)은 이 앱과 **저장 형식이 다른 별개의 앱**입니다.

| | 기존 `main` | 1.0.0 |
|---|---|---|
| 브라우저 저장소 | IndexedDB `pawsmile` | IndexedDB `pawsmile-main` |
| 데이터 구조 | 양치·사진 점수·관찰·진료·훈련·건강 5종·체크리스트 | 양치·사진·기록 9종·적응 단계 |
| 언어 | 한국어·영어 | 한국어 |
| 백업 파일 | 서로 가져올 수 없음 | 서로 가져올 수 없음 |

- 병합해 같은 주소에 배포하면 기존 웹 사용자의 기록은 지워지지는 않지만 **화면에 보이지 않습니다.**
- 기존 서비스 워커(`sw.js`)가 옛 화면을 계속 보여줄 수도 있습니다.
- Android 앱은 새로 설치되는 앱이라 이 문제와 무관합니다.
- 병합하려면 먼저 옛 데이터 변환 기능을 만들거나, 웹은 기존 앱을 유지해야 합니다.
