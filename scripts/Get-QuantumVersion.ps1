# Get-QuantumVersion.ps1
# Quantum Versioning & Build Standard, section 4 (verbatim logic; formatted).
# https://app.notion.com/p/Quantum-Versioning-Build-Standard-426cf571c0d681428451c42b036ee4f4
#
# Generates and exports QUANTUM_VERSION, QUANTUM_BUILD, QUANTUM_FULL_VER and QUANTUM_IMAGE_TAG
# on Tritium before Docker builds or service deploys. Run it from the app folder.
# .version-state (gitignored) is shared with the git commit hook (scripts/version.mjs):
#   -NoIncrement  reuse today's committed N, so the result matches version.json
#   (no switch)   count a new deploy run, N+1
# With Node available, `npm run -s version:env -- --ps | Invoke-Expression` gives the same
# variables straight from the committed version.json. See README → Versioning.

param(
  [ValidateSet("dev", "exp", "rc", "stable", "auto")]
  [string]$Channel = "auto",
  [switch]$NoIncrement
)

$Today = (Get-Date).ToUniversalTime().ToString("yyyy.MM.dd")
$Time = (Get-Date).ToUniversalTime().ToString("HHmm")
$StateFile = ".version-state"

# 1. Resolve daily release counter (.1, .2, .3...)
if (Test-Path $StateFile) {
  $SavedDate, $Count = (Get-Content $StateFile) -split ":"
  if ($SavedDate -eq $Today) {
    $Count = if ($NoIncrement) { [int]$Count } else { [int]$Count + 1 }
  } else {
    $Count = 1
  }
} else {
  $Count = 1
}
"$Today`:$Count" | Set-Content $StateFile

# 2. Resolve release channel from Git branch if set to auto
if ($Channel -eq "auto") {
  $Branch = (git rev-parse --abbrev-ref HEAD 2>$null)
  $Channel = switch -Regex ($Branch) {
    "^main$|^master$" { "stable" }
    "^staging$|^rc/" { "rc" }
    "^exp/|^feat/" { "exp" }
    default { "dev" }
  }
}

# 3. Resolve Git commit hash and dirty state
$Hash = (git rev-parse --short=7 HEAD 2>$null)
if (-not $Hash) { $Hash = "nogit" }
$Dirty = if (git status --porcelain 2>$null) { "-dirty" } else { "" }

# 4. Export formatted strings
$Version = "v$Today.$Count-$Channel"
$Build = "$Time-$Hash$Dirty"
$Full = "$Version+build.$Build"
$ImageTag = "$Today.$Count-$Channel-$Build"

$env:QUANTUM_VERSION = $Version
$env:QUANTUM_BUILD = $Build
$env:QUANTUM_FULL_VER = $Full
$env:QUANTUM_IMAGE_TAG = $ImageTag

Write-Output "Version : $Version"
Write-Output "Build   : $Build"
Write-Output "Full    : $Full"
Write-Output "Docker  : $ImageTag"
