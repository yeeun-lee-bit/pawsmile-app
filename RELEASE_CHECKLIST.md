# PAWSMILE 출시 체크리스트

## 병합 전
- [ ] PR 미리보기에서 첫 화면·기록·리포트·영어 전환 확인
- [ ] 실제 휴대폰(특히 iPhone Safari)에서 카메라, 백업 내보내기·복원, 공유, 홈 화면 추가 확인
- [ ] main을 배포하는 설정이 무엇인지 확인(main에는 지금 정적 체험판 HTML만 있음)
- [ ] Vercel 프로젝트의 배포 브랜치·루트 폴더 설정

## 운영 정보
- [ ] 운영자명, 문의처, 개인정보처리방침·약관 시행일, 법률 검토
- [ ] 환경 변수: `NEXT_PUBLIC_SITE_URL`(필수), `NEXT_PUBLIC_CONTACT_EMAIL` 또는 `NEXT_PUBLIC_FEEDBACK_URL`(없으면 피드백은 복사만 됨)
- [ ] 수의사의 콘텐츠 검토, 영어 원어민 검수
- [ ] 앱에 든 사진·아이콘의 이용 권한 확인
- [ ] "PawSmile" 상표·스토어 이름 중복 확인

## 검색 등록(배포 후)
1. [Google Search Console](https://search.google.com/search-console)에 도메인 등록 → 소유 확인 → `/sitemap.xml` 제출
2. [Bing Webmaster Tools](https://www.bing.com/webmasters)에 등록(Search Console에서 가져오기 가능) → sitemap 제출
3. `/robots.txt`에서 OAI-SearchBot 허용 확인, 호스팅 방화벽이 차단하지 않는지 확인
4. 노출·인용은 보장되지 않음

## 앱 스토어(로드맵)
- [ ] 네이티브 포장, 서명, 실기기 테스트, 스토어 정보(docs/marketing.md)
