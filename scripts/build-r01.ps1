[CmdletBinding()]
param([string]$Dotnet = 'dotnet', [string]$Node = 'node')
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$nodeCommand = (Get-Command $Node -ErrorAction Stop).Source
$dotnetCommand = (Get-Command $Dotnet -ErrorAction Stop).Source
$nodeVersion = & $nodeCommand --version
if ($nodeVersion -notmatch '^v24\.') { throw 'Use the approved Node24 build baseline.' }
$stamp = [DateTimeOffset]::UtcNow.ToString('yyyyMMddTHHmmssfffZ')
$out = Join-Path $root "dist/GeoAssets-R0.1-candidate-$stamp"
New-Item -ItemType Directory -Path $out | Out-Null
try {
    & $dotnetCommand publish (Join-Path $root 'backend/GeoAssets.Api') -c Release --no-restore -p:DebugType=None -o (Join-Path $out 'api')
    if ($LASTEXITCODE -ne 0) { throw 'API publish failed.' }
    $priorPath = $env:PATH
    try {
        $env:PATH = (Split-Path $nodeCommand) + ';' + $priorPath
        Push-Location (Join-Path $root 'frontend')
        try {
            & $nodeCommand node_modules/typescript/bin/tsc --noEmit
            if ($LASTEXITCODE -ne 0) { throw 'Frontend typecheck failed.' }
            & $nodeCommand node_modules/vite/bin/vite.js build
            if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
        } finally { Pop-Location }
    } finally { $env:PATH = $priorPath }
    New-Item -ItemType Directory -Path (Join-Path $out 'web'),(Join-Path $out 'scripts') | Out-Null
    Copy-Item (Join-Path $root 'frontend/dist/*') (Join-Path $out 'web') -Recurse
    Copy-Item (Join-Path $root 'docs/engineering/evidence/boundary-source') (Join-Path $out 'reference') -Recurse
    Copy-Item (Join-Path $root 'infra/Caddyfile') (Join-Path $out 'web/Caddyfile')
    Copy-Item (Join-Path $root 'scripts/new-local-certificate.ps1') (Join-Path $out 'scripts')
    Copy-Item (Join-Path $root '.env.example') (Join-Path $out '.env.example')
    Copy-Item (Join-Path $root 'docs/implementation/R01-Candidate-Setup.md') (Join-Path $out 'README.md')
    $runtimeDocker = (Get-Content (Join-Path $root 'backend/Dockerfile') -Raw).Split('FROM mcr.microsoft.com/dotnet/aspnet:10.0')[1]
    ('FROM mcr.microsoft.com/dotnet/aspnet:10.0' + $runtimeDocker.Replace('COPY --from=build /out .','COPY . .')) | Set-Content (Join-Path $out 'api/Dockerfile') -Encoding utf8
    "FROM caddy:2-alpine`nCOPY Caddyfile /etc/caddy/Caddyfile`nCOPY index.html /srv/index.html`nCOPY assets /srv/assets`nEXPOSE 8443" | Set-Content (Join-Path $out 'web/Dockerfile') -Encoding utf8
    $compose = Get-Content (Join-Path $root 'compose.yaml') -Raw
    $compose.Replace('name: geoassets-local','name: geoassets-r01-candidate').Replace('context: ./backend','context: ./api').Replace('./docs/engineering/evidence/boundary-source:/reference:ro','./reference:/reference:ro').Replace("context: .`r`n      dockerfile: infra/Dockerfile.web",'context: ./web').Replace("context: .`n      dockerfile: infra/Dockerfile.web",'context: ./web') | Set-Content (Join-Path $out 'compose.yaml') -Encoding utf8
    $files = @(Get-ChildItem $out -Recurse -File)
    if ($files | Where-Object { $_.Extension -in '.key','.pem' -or $_.Name -eq '.env' }) { throw 'Private configuration must not enter the bundle.' }
    $manifest = [ordered]@{ format=1; candidate=$true; accepted=$false; builtUtc=[DateTimeOffset]::UtcNow.ToString('o'); node=$nodeVersion; dotnet=(& $dotnetCommand --version); files=@($files | ForEach-Object { @{ path=[IO.Path]::GetRelativePath($out,$_.FullName).Replace('\','/'); sha256=(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant() } }) }
    $manifest | ConvertTo-Json -Depth 5 | Set-Content (Join-Path $out 'manifest.json') -Encoding utf8
    Compress-Archive -LiteralPath $out -DestinationPath "$out.zip" -CompressionLevel Optimal
    Write-Output "Candidate: $out.zip"
    Write-Output 'Build/package only. Container boot, database, browser and release acceptance are separate.'
} catch { throw "Candidate incomplete at $out : $_" }
