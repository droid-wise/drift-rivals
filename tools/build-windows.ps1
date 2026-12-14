$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$compiler = Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$output = Join-Path $root 'dist/DriftRivals.exe'
$stage = Join-Path $root 'dist/windows'
$files = 'styles.css', 'game.js', 'online.js', 'firebase-web.json', 'maps/sample-hills.glb'

New-Item -ItemType Directory -Path (Join-Path $stage 'vendor') -Force | Out-Null
$vendor = @{
    'vendor/three.min.js' = 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'
    'vendor/GLTFLoader.js' = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'
    'vendor/three-LICENSE' = 'https://cdn.jsdelivr.net/npm/three@0.128.0/LICENSE'
}
foreach ($file in $vendor.Keys) {
    Invoke-WebRequest -Uri $vendor[$file] -OutFile (Join-Path $stage $file)
}
$html = [IO.File]::ReadAllText((Join-Path $root 'index.html'))
$html = $html.Replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', './vendor/three.min.js')
$html = $html.Replace($vendor['vendor/GLTFLoader.js'], './vendor/GLTFLoader.js')
[IO.File]::WriteAllText((Join-Path $stage 'index.html'), $html, [Text.UTF8Encoding]::new($false))
$resources = foreach ($file in $files) { '/resource:' + (Join-Path $root $file) + ',' + $file }
$resources += foreach ($file in (@('index.html') + @($vendor.Keys))) { '/resource:' + (Join-Path $stage $file) + ',' + $file }
& $compiler /nologo /target:exe /optimize+ "/out:$output" @resources (Join-Path $PSScriptRoot 'DriftRivalsLauncher.cs')
if ($LASTEXITCODE -ne 0) { throw 'Windows launcher compilation failed.' }
Get-Item -LiteralPath $output
