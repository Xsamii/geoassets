[CmdletBinding()]
param([Parameter(Mandatory)][string]$Archive)
$ErrorActionPreference = 'Stop'
$path = (Resolve-Path -LiteralPath $Archive).Path
$zip = [IO.Compression.ZipFile]::OpenRead($path)
try {
    $prefix = [IO.Path]::GetFileNameWithoutExtension($path) + '/'
    $entry = $zip.GetEntry($prefix + 'manifest.json')
    if (!$entry) { throw 'Candidate manifest missing.' }
    $reader = [IO.StreamReader]::new($entry.Open())
    try { $manifest = $reader.ReadToEnd() | ConvertFrom-Json } finally { $reader.Dispose() }
    if (!$manifest.candidate -or $manifest.accepted) { throw 'Unexpected candidate status.' }
    foreach ($file in $manifest.files) {
        if ($file.path -match '(^/|(^|/)\.\.(/|$)|:)') { throw 'Unsafe manifest path.' }
        $entry = $zip.GetEntry($prefix + $file.path)
        if (!$entry) { throw "Missing file: $($file.path)" }
        $stream = $entry.Open()
        try { $hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($stream)).ToLowerInvariant() } finally { $stream.Dispose() }
        if ($hash -ne $file.sha256) { throw "Hash mismatch: $($file.path)" }
    }
    foreach ($required in @('api/GeoAssets.Api.dll','web/index.html','web/assets/','compose.yaml','.env.example','README.md','reference/ODbL-1.0.txt')) {
        if (!($zip.Entries | Where-Object { $_.FullName.StartsWith($prefix + $required, [StringComparison]::Ordinal) })) { throw "Missing: $required" }
    }
    if ($zip.Entries.FullName | Where-Object { $_ -match '\.(key|pem)$|/\.env$|node_modules|pg18-data' }) { throw 'Unexpected private/runtime data.' }
    [pscustomobject]@{ archive=[IO.Path]::GetFileName($path); sha256=(Get-FileHash -LiteralPath $path).Hash.ToLowerInvariant(); verifiedFiles=$manifest.files.Count; result='PASS'; scope='Archive integrity and required content only; runtime acceptance separate' }
} finally { $zip.Dispose() }
