# FOX installer for Windows PowerShell — adopt (or upgrade) FOX in the current repo.
#
#   irm https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.ps1 -OutFile install.ps1
#   .\install.ps1                        # plan, then ask before writing
#   .\install.ps1 --yes                  # non-interactive
#
# Before writing anything this script prints:
#   1. where the framework came from, the ref it checked out, and the commit;
#   2. the sha256 of the bin/fox it fetched;
#   3. the full bootstrap plan — every path FOX will create or modify.
# It then applies on a new branch (fox/bootstrap) and never touches your
# default branch.
#
# Verification:
#   $env:FOX_REF          pin a tag, branch or commit (default: main)
#   $env:FOX_BIN_SHA256   expected sha256 of bin/fox — a mismatch aborts
#   $env:FOX_REPO         use a fork or mirror
#
# This script itself is fetched over HTTPS and nothing verifies its contents.
# Read it, or compare its hash against a copy you trust, before running it.
$ErrorActionPreference = 'Stop'
$FoxRepo = if ($env:FOX_REPO) { $env:FOX_REPO } else { 'https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git' }
$FoxRef  = if ($env:FOX_REF)  { $env:FOX_REF }  else { 'main' }
$Target  = if ($env:FOX_TARGET) { $env:FOX_TARGET } else { (Get-Location).Path }
$Yes     = $args -contains '--yes' -or $args -contains '-y'
$Pass    = @($args | Where-Object { $_ -ne '--yes' -and $_ -ne '-y' })

if (-not (Get-Command git -ErrorAction SilentlyContinue))  { throw '[fox] git is required.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw '[fox] Node.js 18+ is required: https://nodejs.org' }
$major = [int](node -p 'process.versions.node.split(".")[0]')
if ($major -lt 18) { throw "[fox] Node.js 18+ required (found $(node --version))." }
if (-not (Test-Path (Join-Path $Target '.git'))) { throw "[fox] $Target is not a git repository — run 'git init' there first." }

$tmp = Join-Path ([IO.Path]::GetTempPath()) ("fox-" + [guid]::NewGuid())
try {
  Write-Host "[fox] Source:  $FoxRepo"
  Write-Host "[fox] Ref:     $FoxRef"

  $clone = Join-Path $tmp 'fox'
  git clone -q --depth 1 --branch $FoxRef $FoxRepo $clone 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "[fox] '$FoxRef' is not a branch or tag - fetching it as a commit."
    New-Item -ItemType Directory -Force -Path $clone | Out-Null
    git -C $clone init -q
    git -C $clone remote add origin $FoxRepo
    git -C $clone fetch -q --depth 1 origin $FoxRef
    git -C $clone checkout -q FETCH_HEAD
    if ($LASTEXITCODE -ne 0) { throw "[fox] Could not fetch $FoxRef from $FoxRepo." }
  }

  $commit  = (git -C $clone rev-parse HEAD).Trim()
  $version = if (Test-Path (Join-Path $clone 'VERSION')) { (Get-Content (Join-Path $clone 'VERSION') -Raw).Trim() } else { 'unknown' }
  $binSha  = (Get-FileHash (Join-Path $clone 'bin/fox') -Algorithm SHA256).Hash.ToLower()

  Write-Host "[fox] Commit:  $commit"
  Write-Host "[fox] Version: $version"
  Write-Host "[fox] bin/fox: sha256 $binSha"

  if ($env:FOX_BIN_SHA256) {
    if ($env:FOX_BIN_SHA256.ToLower() -ne $binSha) {
      throw "[fox] Checksum mismatch: FOX_BIN_SHA256=$($env:FOX_BIN_SHA256) but the fetched bin/fox is $binSha. Refusing to run an unverified checkout."
    }
    Write-Host '[fox] Checksum matches FOX_BIN_SHA256.'
  }

  Write-Host "[fox] Target:  $Target"
  Write-Host '[fox] The plan below lists every path FOX will create or modify.'
  Write-Host ''
  $fox = Join-Path $clone 'bin/fox'
  node $fox bootstrap $Target @Pass

  if (-not $Yes) {
    $reply = Read-Host '[fox] Apply this plan on a new branch fox/bootstrap? [y/N]'
    if ($reply -notmatch '^(y|yes)$') { Write-Host '[fox] Nothing changed.'; return }
  }
  node $fox bootstrap $Target --apply @Pass
} finally {
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
