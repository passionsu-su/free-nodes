# optimize-runner.ps1 — 在国内云电脑上优化 free-nodes 的 self-hosted runner
#
# 作用：
#  1. 让测速用的 mihomo 绑定物理网卡 + 国内 DNS，绕开本机 VPN（TUN/规则模式），
#     这样 cn.yaml 筛出来的是"国内直连真能通"的节点，而不是借了你 VPN 才通的。
#  2. 让 runner 访问 GitHub 走本机 Clash 的 HTTP 代理（更稳），本机地址不走代理。
#  3. 避开测试端口冲突（9090/17890 被占用时自动换）。
#  4. 自检，并重启 runner 让设置生效。
#
# 用法（管理员 PowerShell）：
#   powershell -ExecutionPolicy Bypass -File .\optimize-runner.ps1
#   可选参数：-RunnerDir C:\actions-runner  -ProxyPort 7897  -NoProxy
param(
  [string]$RunnerDir = "C:\actions-runner",
  [int]$ProxyPort = 0,          # 0 = 自动探测 Clash 端口
  [switch]$NoProxy,             # 不给 runner 设 GitHub 代理
  [string]$Dns = "223.5.5.5,119.29.29.29"
)
$ErrorActionPreference = "Stop"
function Info($m){ Write-Host "[*] $m" -ForegroundColor Cyan }
function Ok($m){ Write-Host "[OK] $m" -ForegroundColor Green }
function Warn($m){ Write-Host "[!] $m" -ForegroundColor Yellow }

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Warn "建议用管理员身份运行（重启 runner 服务需要）。"
}
if (-not (Test-Path (Join-Path $RunnerDir "config.cmd"))) { throw "没找到 runner 目录：$RunnerDir（用 -RunnerDir 指定）" }
Ok "runner 目录：$RunnerDir"

# ---- 1. 找物理网卡（排除 TUN / 虚拟网卡） -----------------------------------
$virt = 'wintun|tap|tun|meta|mihomo|clash|verge|wireguard|zerotier|tailscale|hyper-v|vmware|virtualbox|loopback|singbox|sing-box'
$routes = Get-NetRoute -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue | Sort-Object { $_.RouteMetric + $_.InterfaceMetric }
$tun = @(); $phys = $null
foreach ($r in $routes) {
  $ad = Get-NetAdapter -InterfaceIndex $r.InterfaceIndex -ErrorAction SilentlyContinue
  if (-not $ad -or $ad.Status -ne "Up") { continue }
  if (("$($ad.Name) $($ad.InterfaceDescription)") -match $virt) { $tun += $ad.Name; continue }
  if (-not $phys) { $phys = $ad }
}
if (-not $phys) { throw "没找到物理网卡的默认路由。" }
$physIp = (Get-NetIPAddress -InterfaceIndex $phys.ifIndex -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "169.254*" } | Select-Object -First 1).IPAddress
Ok "物理网卡：$($phys.Name)（$($phys.InterfaceDescription)，$physIp）"
if ($tun.Count) { Info "检测到 VPN/TUN 网卡：$($tun -join ', ')，测速将绕开它" } else { Info "未检测到 TUN 网卡（规则模式/系统代理），仍会绑定物理网卡以防万一" }

# ---- 2. 测试端口：被占用就换 ---------------------------------------------
function PortBusy($p){ [bool](Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue) }
function PickPort($pref, $alts){ foreach($p in @($pref)+$alts){ if(-not (PortBusy $p)){ return $p } }; throw "找不到空闲端口" }
$ctrl  = PickPort 9090  @(19090,29090,39090)
$mixed = PickPort 17890 @(27890,37890,47890)
if ($ctrl -ne 9090)   { Warn "9090 被占用（多半是你的 Clash），测试控制端口改用 $ctrl" }
if ($mixed -ne 17890) { Warn "17890 被占用，测试代理端口改用 $mixed" }

# ---- 3. 探测 Clash 的 HTTP 代理端口（给 runner 访问 GitHub 用） ------------
$proxy = $null
if (-not $NoProxy) {
  $cands = if ($ProxyPort) { @($ProxyPort) } else { @(7897,7890,7891,7899,10809,1080) }
  foreach ($p in $cands) {
    if (-not (PortBusy $p)) { continue }
    & curl.exe -s -o NUL -m 10 -x "http://127.0.0.1:$p" https://api.github.com/zen
    if ($LASTEXITCODE -eq 0) { $proxy = "http://127.0.0.1:$p"; break }
  }
  if ($proxy) { Ok "Clash 代理可用：$proxy（runner 访问 GitHub 走它）" } else { Warn "没探测到可用的 Clash HTTP 端口，runner 将直连 GitHub（可用 -ProxyPort 指定）" }
}

# ---- 4. 写 runner 的 .env（保留原有其他项） --------------------------------
$envPath = Join-Path $RunnerDir ".env"
$kv = [ordered]@{}
if (Test-Path $envPath) {
  foreach ($line in [IO.File]::ReadAllLines($envPath)) {
    if ($line -match '^\s*([^#=\s][^=]*)=(.*)$') { $kv[$matches[1].Trim()] = $matches[2] }
  }
}
$kv["MIHOMO_IFACE"]      = $phys.Name
$kv["MIHOMO_DNS"]        = $Dns
$kv["MIHOMO_CTRL_PORT"]  = "$ctrl"
$kv["MIHOMO_MIXED_PORT"] = "$mixed"
foreach ($k in "http_proxy","https_proxy","HTTP_PROXY","HTTPS_PROXY") { if ($proxy) { $kv[$k] = $proxy } else { $kv.Remove($k) } }
$kv["no_proxy"] = "localhost,127.0.0.1,::1"; $kv["NO_PROXY"] = $kv["no_proxy"]
if (Test-Path $envPath) { Copy-Item $envPath "$envPath.bak" -Force }
$lines = foreach ($k in $kv.Keys) { "$k=$($kv[$k])" }
[IO.File]::WriteAllLines($envPath, [string[]]$lines, (New-Object Text.UTF8Encoding($false)))
Ok "已写入 $envPath（旧文件备份为 .env.bak）"

# ---- 5. 自检：物理网卡直连应能上国内、上不了谷歌 ----------------------------
Info "自检（经物理网卡直连，不走 VPN）..."
& curl.exe -s -o NUL -m 8 --interface $physIp http://connect.rom.miui.com/generate_204
if ($LASTEXITCODE -eq 0) { Ok "国内目标直连通" } else { Warn "国内目标直连不通（curl $LASTEXITCODE），检查网卡名/绑定是否被 VPN 拦截" }
& curl.exe -s -o NUL -m 8 --interface $physIp https://www.gstatic.com/generate_204
if ($LASTEXITCODE -ne 0) { Ok "gstatic 直连不通 —— 说明绕开 VPN 成功，测出来的就是国内真实可用性" }
else { Warn "gstatic 直连居然通了：要么这台云电脑本身不在墙内，要么流量仍被 VPN 接管（TUN 严格路由）。若是后者，在 Clash 规则最前面加：PROCESS-NAME,mihomo.exe,DIRECT" }

# ---- 6. 重启 runner ---------------------------------------------------------
$svc = Get-Service -Name "actions.runner.*" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($svc) {
  Restart-Service $svc.Name -Force
  Ok "已重启 runner 服务：$($svc.Name)"
} else {
  Warn "runner 不是服务方式运行：请在 run.cmd 窗口按 Ctrl+C，然后重新运行 run.cmd"
}
Ok "完成。下次 China 任务会用新设置；也可在 GitHub Actions 里手动 Run workflow 立刻验证。"
