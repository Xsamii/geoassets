[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$bin = Join-Path $root '.local/postgresql18/pgsql/bin'
$data = Join-Path $root '.local/pg18-data'
if (!(Test-Path (Join-Path $bin 'pg_ctl.exe')) -or !(Test-Path (Join-Path $data 'PG_VERSION'))) { throw 'Prepared local PostgreSQL18 cluster is required. See Run-Local.md.' }
& (Join-Path $bin 'pg_isready.exe') -h 127.0.0.1 -p 55438 -t 2
if ($LASTEXITCODE -eq 0) { Write-Output 'PostgreSQL already responds on55438. No duplicate server start attempted; verify its database before use.'; return }
# The prepared cluster uses55438; an unqualified start otherwise falls back to5432.
& (Join-Path $bin 'pg_ctl.exe') status -D $data
if ($LASTEXITCODE -eq 0) { Write-Output 'Existing cluster is running; no restart or configuration change performed.'; return }
& (Join-Path $bin 'pg_ctl.exe') start -D $data -l (Join-Path $root '.local/pg18-project.log') -o '-h 127.0.0.1 -p 55438' -w -t 20
if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL startup failed. Inspect .local/pg18-project.log.' }
