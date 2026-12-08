# FOX installer for Windows PowerShell — adopt (or upgrade) FOX in the current repo.
#
#   irm https://raw.githubusercontent.com/xgrayfoxss21/FOX-Framework---Focus-Orchestration-eXecution/main/install.ps1 | iex
#
# Shows the plan first and asks before changing anything. Applies on a new
# branch (fox/bootstrap). Needs git + Node 18+.
$ErrorActionPreference = 'Stop'
$FoxRepo = if ($env:FOX_REPO) { $env:FOX_REPO } else { 'https://github.com/xgrayfoxss21/FOX-Framework---Focus-Orchestration-eXecution.git' }
$Target  = if ($env:FOX_TARGET) { $env:FOX_TARGET } else { (Get-Location).Path }
$Yes     = $args -contains '--yes' -or $args -contains '-y'
$Pass    = @($args | Where-Object { $_ -ne '--yes' -and $_ -ne '-y' })

if (-not (Get-Command git -ErrorAction SilentlyContinue))  { throw '[fox] git is required.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw '[fox] Node.js 18+ is required: https://nodejs.org' }
$major = [int](node -p 'process.versions.node.split(".")[0]')
if ($major -lt 18) { throw "[fox] Node.js 18+ required (found $(node --version))." }

$tmp = Join-Path ([IO.Path]::GetTempPath()) ("fox-" + [guid]::NewGuid())
try {
  Write-Host '[fox] Fetching FOX...'
  git clone -q --depth 1 $FoxRepo (Join-Path $tmp 'fox')
  $fox = Join-Path $tmp 'fox/bin/fox'
  node $fox bootstrap $Target @Pass
  if (-not $Yes) {
    $reply = Read-Host '[fox] Apply this plan on a new branch fox/bootstrap? [y/N]'
    if ($reply -notmatch '^(y|yes)$') { Write-Host '[fox] Nothing changed.'; return }
  }
  node $fox bootstrap $Target --apply @Pass
} finally {
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
