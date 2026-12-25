#!/bin/bash
# macOS·Linux용. 업로드 서명 키를 만들고 GitHub Secrets에 넣을 값을 준비한다. 결과물은 저장소 밖(홈 폴더)에 둔다.
set -euo pipefail
command -v keytool >/dev/null || { echo "Java(JDK)가 필요합니다. https://adoptium.net 에서 설치한 뒤 다시 실행하세요."; exit 1; }
DIR="${1:-$HOME/pawsmile-signing}"
[ -e "$DIR/pawsmile-upload.jks" ] && { echo "이미 키가 있습니다: $DIR/pawsmile-upload.jks (덮어쓰지 않음)"; exit 1; }
mkdir -p "$DIR"; chmod 700 "$DIR"
read -rsp "새 비밀번호(6자 이상): " PW; echo
read -rsp "한 번 더 입력: " PW2; echo
[ "$PW" = "$PW2" ] && [ ${#PW} -ge 6 ] || { echo "비밀번호가 다르거나 너무 짧습니다."; exit 1; }
export PW
keytool -genkeypair -keystore "$DIR/pawsmile-upload.jks" -storepass:env PW -keypass:env PW -alias pawsmile -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=PAWSMILE"
base64 < "$DIR/pawsmile-upload.jks" | tr -d '\n' > "$DIR/ANDROID_KEYSTORE_BASE64.txt"
chmod 600 "$DIR"/*
cat <<MSG
완료: $DIR
GitHub 저장소 > Settings > Secrets and variables > Actions > New repository secret 에 4개를 넣으세요.
  ANDROID_KEYSTORE_BASE64    ANDROID_KEYSTORE_BASE64.txt 파일의 내용 전체
  ANDROID_KEYSTORE_PASSWORD  방금 정한 비밀번호
  ANDROID_KEY_ALIAS          pawsmile
  ANDROID_KEY_PASSWORD       방금 정한 비밀번호
pawsmile-upload.jks와 비밀번호를 두 곳에 백업하고, 등록이 끝나면 txt 파일은 지우세요. 채팅이나 저장소에 올리지 마세요.
MSG
