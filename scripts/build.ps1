$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$app = Join-Path $root 'src/App'
$buildOutput = Join-Path $app 'bin/setup-publish'
$dist = Join-Path $root 'dist'

Push-Location (Join-Path $root 'src/Web')
try {
    if (-not (Test-Path node_modules)) { npm ci; if ($LASTEXITCODE) { exit $LASTEXITCODE } }
    npm run build
    if ($LASTEXITCODE) { exit $LASTEXITCODE }
} finally { Pop-Location }

dotnet publish (Join-Path $app 'PyloneerTeams.csproj') -c Release -r win-x64 --self-contained true `
    -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true `
    -p:EnableCompressionInSingleFile=true -p:DebugType=none -o $buildOutput
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
New-Item -ItemType Directory -Path $dist -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $buildOutput 'PYLONEER-Teams-Setup.exe') -Destination $dist -Force
