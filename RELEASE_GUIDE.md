# 출시 가이드

## 1. 출시 전에 직접 정해야 하는 값

| 항목 | 현재 상태 | 바꿀 곳 |
|---|---|---|
| **앱 ID** | 미정. 임시값 `com.example.pawsmile` | `android/gradle.properties`의 `pawsmile.applicationId` 한 줄 |
| 문의 이메일 | 원본의 `hello@pawsmile.app`. 실제 수신 여부 미확인 | `lib/pawsmile/appInfo.ts` |
| 처리방침 시행일 | 원본의 2026년 1월 1일 | `components/pawsmile/LegalSheets.tsx` |
| 운영자 이름 | 미정 | `store/privacy-policy.html` |

앱 ID는 Google Play에 한 번 올리면 바꿀 수 없습니다. 임시값인 동안에는 서명된 출시 빌드가 일부러 실패합니다.

## 2. GitHub에서 빌드

1. 새 저장소 또는 새 브랜치 `release/pawsmile-1.0.0`에 이 소스를 올립니다. 기존 `main`에는 병합하지 않아도 됩니다.
2. push하면 **Actions > Android 빌드 (APK · AAB)** 가 실행됩니다.
3. 끝나면 실행 결과 화면 아래 **Artifacts**에서 내려받습니다.

| 파일 묶음 | 용도 |
|---|---|
| `pawsmile-debug-apk` | 내 휴대폰에 설치해 시험 |
| `pawsmile-release-UNSIGNED` | 빌드 확인용. 설치·업로드 불가 (Secrets가 없을 때) |
| `pawsmile-release-signed` | 서명된 APK와 Google Play에 올릴 AAB (Secrets가 있을 때) |
| `test-results` | 기능 테스트 결과와 화면 사진 |

- 테스트용 APK는 빌드마다 서명이 달라, 새 버전을 설치하려면 이전 것을 지워야 할 수 있습니다. 지우면 기록도 사라지니 먼저 백업하세요.
- 공개 저장소에서는 Artifacts를 다른 GitHub 사용자도 받을 수 있습니다.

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
