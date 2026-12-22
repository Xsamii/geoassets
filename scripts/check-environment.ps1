[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$results = [Collections.Generic.List[object]]::new()
foreach ($check in @(
    @{ Name = 'node'; Arguments = @('--version') },
    @{ Name = 'npm'; Arguments = @('--version') },
    @{ Name = 'dotnet'; Arguments = @('--list-sdks') },
    @{ Name = 'docker'; Arguments = @('compose', 'version') }
)) {
    $command = Get-Command $check.Name -ErrorAction SilentlyContinue
    if (-not $command) {
        $results.Add([pscustomobject]@{ Tool=$check.Name; Status='UNAVAILABLE'; Detail='Not on PATH' })
        continue
    }
    $arguments = $check.Arguments
    $versionOutput = (& $command.Source @arguments 2>&1 | Out-String).Trim()
    $code = $LASTEXITCODE
    $status = if ($code -eq 0 -and $versionOutput) { 'AVAILABLE' } else { 'UNAVAILABLE' }
    if ($check.Name -eq 'dotnet' -and $versionOutput -notmatch '(?m)^10\.') { $status = 'MISSING_NET10_SDK' }
    if ($check.Name -eq 'node' -and $versionOutput -notmatch '^v24\.') { $status = 'NODE24_BUILD_TOOLS_REQUIRED' }
    $results.Add([pscustomobject]@{ Tool=$check.Name; Status=$status; Detail=$versionOutput })
}
$results | Format-Table -Wrap -AutoSize
Write-Output 'Docker Compose can provide the pinned runtimes; direct development needs .NET 10 SDK, Node 24 LTS build tools and a dedicated PostgreSQL 18/PostGIS instance. Older Node can execute dependency-free helper tests only.'
if (($results | Where-Object { $_.Status -ne 'AVAILABLE' }).Count) { exit 1 }
