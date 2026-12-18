# Rebuilds htdocs/ with only the files the live site needs.
# Upload the CONTENTS of htdocs/ into the htdocs folder of your InfinityFree account.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$out = Join-Path $root 'htdocs'
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
$files = @(
  'index.html',
  'assets\site.js',
  'assets\portrait-txt.js',
  'assets\mateus-costa.jpg',
  'assets\mateus-costa-recorte.png',
  'assets\Mateus_Costa_CV.pdf',
  'assets\zoo\zoo-core.js',
  'assets\zoo\LICENSE-ascii-animals.txt',
  'assets\zoo\LICENSE-ascii-chrome-theme.txt',
  'assets\orb\liveRenderer.js',
  'assets\orb\LICENSE.txt'
)
foreach ($f in $files) {
  $dest = Join-Path $out $f
  New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
  Copy-Item (Join-Path $root $f) $dest
}
Write-Host "htdocs pronto: $($files.Count) arquivos"
