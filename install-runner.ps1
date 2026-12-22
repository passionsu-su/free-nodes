# install-runner.ps1 - 云电脑重置后，一键重装 free-nodes 的 self-hosted runner（china.yml / cn.yaml 用）
# 用法（管理员 PowerShell）：
#   iwr https://cdn.jsdelivr.net/gh/passionsu-su/free-nodes@tools/install-runner.ps1 -OutFile $env:TEMP\ir.ps1; powershell -ep bypass -f $env:TEMP\ir.ps1
# 运行中会让你粘贴注册令牌：GitHub 仓库 free-nodes -> Settings -> Actions -> Runners -> New self-hosted runner -> Windows，
# 页面 config.cmd 那行里 --token 后面那串（1 小时内有效）。
param(
  [string]$Token = "",
  [string]$RunnerDir = "C:\actions-runner",
  [string]$Version = "2.339.1",
  [string]$Name = $env:COMPUTERNAME,
  [switch]$SkipTools,      # 不装 mihomo / 防休眠
  [switch]$SkipOptimize    # 不跑 optimize-runner.ps1
)
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = 'SilentlyContinue'
$Repo = 'https://github.com/passionsu-su/free-nodes'
function Info($m){ Write-Host "[*] $m" -ForegroundColor Cyan }
function Ok($m){ Write-Host "[OK] $m" -ForegroundColor Green }

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw "请用管理员身份运行 PowerShell（安装服务需要）。"
}
if (-not $Token) { $Token = (Read-Host "粘贴 runner 注册令牌 (--token 后面那串)").Trim() }
if (-not $Token) { throw "没有令牌。" }

# 1. 下载 runner（国内镜像优先）
$zipName = "actions-runner-win-x64-$Version.zip"
$src = "https://github.com/actions/runner/releases/download/v$Version/$zipName"
$urls = @("https://ghfast.top/$src", "https://gh-proxy.com/$src", "https://ghproxy.net/$src", $src)
New-Item -ItemType Directory -Force $RunnerDir | Out-Null
$zip = Join-Path $env:TEMP $zipName
Info "[1/5] 下载 runner v$Version ..."
$okDl = $false
foreach ($u in $urls) {
  try { Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile $zip -TimeoutSec 600
        if ((Get-Item $zip).Length -gt 50MB) { $okDl = $true; Ok "来自 $u"; break } }
  catch { Write-Host "  $u 失败: $($_.Exception.Message)" }
}
if (-not $okDl) { throw "runner 下载失败，可手动下载 $src 放到 $zip 后重跑。" }

# 2. 解压（若旧目录残留配置，先清掉）
Info "[2/5] 解压到 $RunnerDir ..."
Get-CimInstance Win32_Service -Filter "Name like 'actions.runner.%'" -ErrorAction SilentlyContinue | ForEach-Object {
  Stop-Service $_.Name -Force -ErrorAction SilentlyContinue; sc.exe delete $_.Name | Out-Null }
foreach ($f in '.runner','.credentials','.credentials_rsaparams','.service') { Remove-Item (Join-Path $RunnerDir $f) -Force -ErrorAction SilentlyContinue }
Expand-Archive $zip -DestinationPath $RunnerDir -Force

# 3. 注册：标签 china（china.yml 用 runs-on: [self-hosted, china]），装成开机自启服务
Info "[3/5] 注册 runner（标签 self-hosted,china；同名旧 runner 自动替换）..."
Push-Location $RunnerDir
& .\config.cmd --unattended --url $Repo --token $Token --name $Name --labels china `
  --work _work --replace --runasservice
if ($LASTEXITCODE -ne 0) { Pop-Location; throw "config.cmd 失败（令牌过期就回 GitHub 页面重新取一个）。" }
Pop-Location
Ok "runner 已注册并作为服务运行"

# 4. mihomo + 防休眠（tools 分支 setup.ps1）
if (-not $SkipTools) {
  Info "[4/5] 放置 mihomo.exe + 安装防休眠 ..."
  $s = Join-Path $env:TEMP 'fn-setup.ps1'
  Invoke-WebRequest -UseBasicParsing 'https://cdn.jsdelivr.net/gh/passionsu-su/free-nodes@tools/setup.ps1' -OutFile $s
  & powershell -NoProfile -ExecutionPolicy Bypass -File $s
}

# 5. 测速绑定物理网卡 + GitHub 走本机代理（main 分支 scripts/optimize-runner.ps1）
if (-not $SkipOptimize) {
  Info "[5/5] 优化 runner 网络 ..."
  $o = Join-Path $env:TEMP 'optimize-runner.ps1'
  try {
    Invoke-WebRequest -UseBasicParsing 'https://cdn.jsdelivr.net/gh/passionsu-su/free-nodes@main/scripts/optimize-runner.ps1' -OutFile $o
    & powershell -NoProfile -ExecutionPolicy Bypass -File $o -RunnerDir $RunnerDir
  } catch { Write-Warning "优化步骤失败（不影响 runner 运行）：$($_.Exception.Message)。装好 Clash 后可单独重跑。" }
}

Write-Host ""
Ok "完成。到 GitHub -> Settings -> Actions -> Runners 看到 $Name 显示 Idle 即可；旧的离线 runner 可在那里删掉。"
Write-Host "然后到 Actions -> China-target feeds -> Run workflow 手动跑一次验证。"
