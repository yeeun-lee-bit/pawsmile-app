# PAWSMILE 서명 준비를 한 번에 끝낸다. setup-signing.cmd를 더블클릭하면 실행된다.
# 키와 비밀번호는 이 컴퓨터의 사용자 폴더(pawsmile-signing)와 내 GitHub 저장소의 Secrets에만 저장한다.
$ErrorActionPreference = 'Stop'
$repo = 'yeeun-lee-bit/pawsmile-app'
$branch = 'release/pawsmile-1.0.0'
$dir = Join-Path $HOME 'pawsmile-signing'
$key = Join-Path $dir 'pawsmile-upload.jks'
$pwFile = Join-Path $dir 'pawsmile-password.txt'

function Stop-Here($message) { Write-Host ''; Write-Host "멈춤: $message" -ForegroundColor Yellow; exit 1 }
function Test-Quiet($command) { cmd /c "$command >nul 2>&1"; return $LASTEXITCODE -eq 0 }
function Update-Path { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') }
function Install-Tool($command, $id, $site) {
  if (Get-Command $command -ErrorAction SilentlyContinue) { return }
  Write-Host "$id 설치 중입니다. 허용할지 묻는 창이 뜨면 '예'를 눌러 주세요."
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    winget install --id $id --exact --silent --accept-package-agreements --accept-source-agreements
    Update-Path
  }
  if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { Stop-Here "$site 에서 직접 설치한 뒤 이 파일을 다시 더블클릭해 주세요." }
}

Write-Host '[1/5] 필요한 프로그램 확인'
Install-Tool 'keytool' 'EclipseAdoptium.Temurin.21.JDK' 'https://adoptium.net'
Install-Tool 'gh' 'GitHub.cli' 'https://cli.github.com'

Write-Host '[2/5] GitHub 로그인'
if (-not (Test-Quiet 'gh auth status --hostname github.com')) {
  Write-Host '화면의 8자리 코드를 브라우저에 입력하고 승인해 주세요.'
  gh auth login --hostname github.com --git-protocol https --web
  if ($LASTEXITCODE -ne 0) { Stop-Here 'GitHub 로그인이 끝나지 않았습니다.' }
}
$saved = @(gh secret list --repo $repo --json name --jq '.[].name')
if ($LASTEXITCODE -ne 0) { Stop-Here "$repo 저장소의 설정을 볼 수 없습니다. 저장소 주인 계정으로 로그인했는지 확인해 주세요." }

Write-Host '[3/5] 서명 키'
if ((Test-Path $key) -and (Test-Path $pwFile)) {
  Write-Host '이미 만든 키를 그대로 사용합니다.'
} elseif (Test-Path $key) {
  Stop-Here "키는 있는데 비밀번호 파일이 없습니다. 새로 만들지 않았습니다: $key"
} elseif ($saved -contains 'ANDROID_KEYSTORE_BASE64') {
  Stop-Here 'GitHub에 이미 등록된 키가 있습니다. 바꾸면 업데이트를 올리지 못할 수 있어 새로 만들지 않았습니다.'
} else {
  New-Item -ItemType Directory -Force $dir | Out-Null
  $letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  $bytes = New-Object byte[] 28
  $random = [Security.Cryptography.RandomNumberGenerator]::Create(); $random.GetBytes($bytes); $random.Dispose()
  $env:PW = -join ($bytes | ForEach-Object { $letters[$_ % $letters.Length] })
  [IO.File]::WriteAllText($pwFile, $env:PW)
  keytool -genkeypair -keystore "$key" -storepass:env PW -keypass:env PW -alias pawsmile -keyalg RSA -keysize 4096 -validity 10000 -dname 'CN=LY STUDIO'
  $code = $LASTEXITCODE; Remove-Item Env:PW
  if ($code -ne 0) { Remove-Item $pwFile; Stop-Here '키를 만들지 못했습니다.' }
}
$pw = [IO.File]::ReadAllText($pwFile).Trim()

Write-Host '[4/5] GitHub Secrets 등록'
[Convert]::ToBase64String([IO.File]::ReadAllBytes($key)) | gh secret set ANDROID_KEYSTORE_BASE64 --repo $repo
$ok = $LASTEXITCODE -eq 0
gh secret set ANDROID_KEYSTORE_PASSWORD --repo $repo --body $pw; $ok = $ok -and $LASTEXITCODE -eq 0
gh secret set ANDROID_KEY_PASSWORD --repo $repo --body $pw; $ok = $ok -and $LASTEXITCODE -eq 0
gh secret set ANDROID_KEY_ALIAS --repo $repo --body pawsmile; $ok = $ok -and $LASTEXITCODE -eq 0
if (-not $ok) { Stop-Here 'Secrets를 등록하지 못했습니다. 이 파일을 다시 더블클릭해 주세요. 만든 키는 그대로 사용합니다.' }

Write-Host '[5/5] 서명된 AAB 만들기 (10~30분). 창을 닫지 말고 기다려 주세요.'
$query = "repos/$repo/actions/workflows/android-build.yml/runs?branch=$branch"
$run = gh api $query --jq '.workflow_runs[0].id'
if (-not $run) { Stop-Here 'GitHub에서 빌드 기록을 찾지 못했습니다.' }
if ((gh api "repos/$repo/actions/runs/$run" --jq '.status') -ne 'completed') { Write-Host '진행 중인 빌드가 끝나기를 기다립니다.' }
while ((gh api "repos/$repo/actions/runs/$run" --jq '.status') -ne 'completed') { Start-Sleep -Seconds 20 }
gh run rerun $run --repo $repo
if ($LASTEXITCODE -ne 0) { Stop-Here "빌드를 시작하지 못했습니다. https://github.com/$repo/actions 에서 맨 위 실행을 열고 Re-run all jobs를 눌러 주세요." }
Start-Sleep -Seconds 10
$started = gh api "repos/$repo/actions/runs/$run" --jq '.run_started_at'
$files = "repos/$repo/actions/runs/$run/artifacts?name=pawsmile-release-signed"
$limit = (Get-Date).AddMinutes(90)
while ($true) {
  Start-Sleep -Seconds 20
  $status = gh api "repos/$repo/actions/runs/$run" --jq '.status'
  # 이전에 만든 파일이 아니라 이번 실행에서 새로 만든 파일만 받는다.
  if (@(gh api $files --jq '.artifacts[].created_at' | Where-Object { [string]::CompareOrdinal($_, $started) -ge 0 }).Count -gt 0) { break }
  if ($status -eq 'completed' -or (Get-Date) -gt $limit) { Stop-Here "서명된 파일이 만들어지지 않았습니다. https://github.com/$repo/actions/runs/$run 의 화면을 보내 주세요." }
}
$out = Join-Path $dir ('signed-' + (Get-Date -Format 'yyyyMMdd-HHmm'))
gh run download $run --repo $repo --name pawsmile-release-signed --dir $out
if ($LASTEXITCODE -ne 0) { Stop-Here "내려받지 못했습니다. https://github.com/$repo/actions/runs/$run 에서 pawsmile-release-signed를 받아 주세요." }

Write-Host ''
Write-Host "완료: $out" -ForegroundColor Green
Write-Host '그 안의 .aab 파일을 Play Console에 올리면 됩니다.'
Write-Host "꼭 하세요: $dir 폴더의 pawsmile-upload.jks와 pawsmile-password.txt를 서로 다른 두 곳에 백업하세요. 채팅이나 저장소에는 올리지 마세요."
if (-not $env:CI) { Start-Process explorer.exe $dir }
