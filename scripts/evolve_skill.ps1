param(
  [Parameter(Mandatory=$true)]
  [string]$WorkspaceLibPath,
  [Parameter(Mandatory=$true)]
  [string]$NewVersion,
  [Parameter(Mandatory=$true)]
  [string]$SourceArtwork,
  [Parameter(Mandatory=$true)]
  [string]$Summary,
  [string]$AddedPrimitives = "",
  [string]$AddedRecipes = ""
)

$ErrorActionPreference = "Stop"
$SkillRoot = Split-Path -Parent $PSScriptRoot
$GlobalLibPath = Join-Path $SkillRoot "resources\primitives\core-primitives.js"
$RegistryPath = Join-Path $SkillRoot "evolution\evolution-registry.json"

if (-not (Test-Path -LiteralPath $WorkspaceLibPath)) {
  throw "Workspace library not found: $WorkspaceLibPath"
}

Copy-Item -LiteralPath $WorkspaceLibPath -Destination $GlobalLibPath -Force

$reg = Get-Content -LiteralPath $RegistryPath -Raw -Encoding UTF8 | ConvertFrom-Json
$reg.version = $NewVersion

foreach ($p in ($AddedPrimitives -split ',' | ForEach-Object { $_.Trim() })) {
  if ($p -and ($reg.primitives -notcontains $p)) {
    $reg.primitives += $p
  }
}
foreach ($r in ($AddedRecipes -split ',' | ForEach-Object { $_.Trim() })) {
  if ($r -and ($reg.recipes -notcontains $r)) {
    $reg.recipes += $r
  }
}

$entry = [PSCustomObject]@{
  version = $NewVersion
  timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:sszzz")
  source = $SourceArtwork
  summary = $Summary
}
$reg.history += $entry

$reg | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $RegistryPath -Encoding UTF8
Write-Output "[PoeticArt Self-Evolution] Upgraded global skill to v$NewVersion ($($reg.primitives.Count) primitives, $($reg.recipes.Count) recipes)"
