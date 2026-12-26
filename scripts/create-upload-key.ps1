# Windows PowerShell용. 업로드 서명 키를 만들고 GitHub Secrets에 넣을 값을 준비한다. 결과물은 저장소 밖(사용자 폴더)에 둔다.
$ErrorActionPreference = 'Stop'
if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) { Write-Host 'Java(JDK)가 필요합니다. https://adoptium.net 에서 설치하고 PowerShell을 새로 연 뒤 다시 실행하세요.'; exit 1 }
$dir = Join-Path $HOME 'pawsmile-signing'
$key = Join-Path $dir 'pawsmile-upload.jks'
if (Test-Path $key) { Write-Host "이미 키가 있습니다: $key (덮어쓰지 않음)"; exit 1 }
New-Item -ItemType Directory -Force $dir | Out-Null
function Read-Secret($label) { [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR((Read-Host $label -AsSecureString))) }
$pw = Read-Secret '새 비밀번호(6자 이상)'
if ($pw -cne (Read-Secret '한 번 더 입력') -or $pw.Length -lt 6) { Write-Host '비밀번호가 다르거나 너무 짧습니다.'; exit 1 }
$env:PW = $pw
keytool -genkeypair -keystore "$key" -storepass:env PW -keypass:env PW -alias pawsmile -keyalg RSA -keysize 4096 -validity 10000 -dname 'CN=PAWSMILE'
$code = $LASTEXITCODE; Remove-Item Env:PW
if ($code -ne 0) { Write-Host '키를 만들지 못했습니다.'; exit 1 }
[Convert]::ToBase64String([IO.File]::ReadAllBytes($key)) | Set-Content -NoNewline -Encoding ascii (Join-Path $dir 'ANDROID_KEYSTORE_BASE64.txt')
Write-Host "완료: $dir"
Write-Host 'GitHub 저장소 > Settings > Secrets and variables > Actions > New repository secret 에 4개를 넣으세요.'
Write-Host '  ANDROID_KEYSTORE_BASE64    ANDROID_KEYSTORE_BASE64.txt 파일의 내용 전체'
Write-Host '  ANDROID_KEYSTORE_PASSWORD  방금 정한 비밀번호'
Write-Host '  ANDROID_KEY_ALIAS          pawsmile'
Write-Host '  ANDROID_KEY_PASSWORD       방금 정한 비밀번호'
Write-Host 'pawsmile-upload.jks와 비밀번호를 두 곳에 백업하고, 등록이 끝나면 txt 파일은 지우세요. 채팅이나 저장소에 올리지 마세요.'
