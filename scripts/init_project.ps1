param(
  [Parameter(Mandatory=$false)]
  [string]$WorkspaceDir = (Join-Path (Get-Location) "poetic-art-studio"),
  [Parameter(Mandatory=$false)]
  [string]$ArtworkSlug = ""
)

$ErrorActionPreference = "Stop"
$SkillRoot = Split-Path -Parent $PSScriptRoot
$SourceLib = Join-Path $SkillRoot "resources\primitives\core-primitives.js"
$TargetLibDir = Join-Path $WorkspaceDir "lib"
$TargetLib = Join-Path $TargetLibDir "core-primitives.js"

New-Item -ItemType Directory -Force -Path $TargetLibDir | Out-Null
Copy-Item -LiteralPath $SourceLib -Destination $TargetLib -Force
Write-Output "[PoeticArt Skill] Synced latest core-primitives.js to $TargetLib"

if ($ArtworkSlug -ne "") {
  $ArtDir = Join-Path $WorkspaceDir $ArtworkSlug
  New-Item -ItemType Directory -Force -Path $ArtDir | Out-Null
  $Starter = Join-Path $SkillRoot "resources\templates\artwork-starter.html"
  $IndexHtml = Join-Path $ArtDir "index.html"
  if (-not (Test-Path -LiteralPath $IndexHtml) -and (Test-Path -LiteralPath $Starter)) {
    Copy-Item -LiteralPath $Starter -Destination $IndexHtml
    Write-Output "[PoeticArt Skill] Scaffolded new 3:4 artwork at $IndexHtml"
  }
}
