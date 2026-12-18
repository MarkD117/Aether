# Run from the repository root after npm run build.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Get-Location).Path
$files = @(git ls-files)
if ($LASTEXITCODE -ne 0 -or $files.Count -lt 1) {throw 'Cannot determine tracked files'}
$files += Get-ChildItem -LiteralPath 'dist' -Recurse -File | ForEach-Object {
  $_.FullName.Substring($root.Length+1).Replace('\','/')
}
$filename = Join-Path $root 'AETHER.zip'
if (Test-Path -LiteralPath $filename) {throw 'Archive already exists'}
$archive = [System.IO.Compression.ZipFile]::Open($filename,'Create')
try {
  foreach ($name in $files) {
    $source = (Resolve-Path -LiteralPath $name).Path
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$source,$name,'Fastest')
  }
} finally {
  $archive.Dispose()
}
$check = [System.IO.Compression.ZipFile]::OpenRead($filename)
try {
  foreach ($name in $files) {
    $entry = $check.GetEntry($name)
    if (!$entry -or !$entry.Length) {throw "Missing file $name"}
    $stream = $entry.Open()
    try {
      $digest = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash
      if ($digest -ne (Get-FileHash -LiteralPath $name -Algorithm SHA256).Hash) {throw "Mismatch in $name"}
    } finally { $stream.Dispose() }
  }
  Write-Output "Validated $($check.Entries.Count) files"
} finally { $check.Dispose() }
Get-Item -LiteralPath $filename | Select-Object Name,Length
