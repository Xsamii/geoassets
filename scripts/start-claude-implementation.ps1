[CmdletBinding()]
param(
    [switch]$Interactive,
    [ValidateSet('auto', 'acceptEdits', 'manual')]
    [string]$PermissionMode = 'auto'
)

$ErrorActionPreference = 'Stop'
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$claudeCommand = Get-Command claude -ErrorAction SilentlyContinue
$claudeExecutable = if ($claudeCommand) {
    $claudeCommand.Source
} else {
    Join-Path $env:USERPROFILE '.local\bin\claude.exe'
}
if (-not (Test-Path -LiteralPath $claudeExecutable -PathType Leaf)) {
    throw 'Claude Code was not found. This launcher does not install system software.'
}
foreach ($requiredFile in @('CLAUDE.md', 'docs\sources\Client-G3-Approval-and-Claude-Implementation.md', 'docs\sources\Client-Claude-Multi-Agent-Authorization.md', 'docs\implementation\Claude-Team.md', '.claude\agents\geo-backend.md', '.claude\agents\geo-frontend.md', '.claude\agents\geo-qa.md', 'docs\engineering\Delivery-Plan.md', '.agents\skills\geoassets-implementation\SKILL.md')) {
    if (-not (Test-Path -LiteralPath (Join-Path $projectRoot $requiredFile) -PathType Leaf)) {
        throw "Missing handoff input: $requiredFile"
    }
}

$implementationPrompt = @'
G3 is approved in SRC-13 and multiple local Claude subagents are explicitly authorized in SRC-14. Act as the local implementation coordinator. Read CLAUDE.md, both approval sources and docs/implementation/Claude-Team.md, then the existing R0.1 plan/task contracts and relevant Skills. Implement R0.1 including name/asset-number search now. Inspect and preserve uncommitted work. Begin coordinator-owned R01-01/T-09-02-01 foundation/contracts; then use your Agent tool to dispatch geo-backend, geo-frontend and geo-qa on bounded independent work with exact task/FR/AC IDs, dependencies and exclusive file ownership. At most three workers; no recursive delegation or other agent types. Backend owns backend/, frontend owns frontend/, QA owns tests/ and assigned ignored evidence; you own root/shared contracts/integration and docs/implementation/Progress.md. Serialize dependency installs, migrations/runtime changes and real checks; do not run checks against a concurrently changing shared candidate. Test authoring can overlap implementation against frozen contracts; real acceptance waits for actual prerequisites. Verify worker claims independently and keep mandatory failures/unrun/human decisions unmet. Use one simple toolchain probe per call, without chained or nested shells. Do not evade denied actions or network restrictions, change approved scope/stack/estimates, waive checks, use remote control/cloud execution, inspect credentials, change global settings/installers, commit/push, mutate remote trackers, deploy or use live data. Keep files/dependencies in this repository. The outer Codex assistant owns approval-source files and Claude-Launch.json. Missing SDK/DB/network/tools mean NOT RUN/BLOCKED for affected work; continue independent authorized source work. Use the existing signed-in account. Begin actual implementation and return observed evidence, not a plan-only response.
'@

$claudeArguments = @(
    '--name', 'GeoAssets R0.1 implementation',
    '--permission-mode', $PermissionMode,
    '--strict-mcp-config',
    '--setting-sources', 'project',
    '--settings', (Join-Path $projectRoot '.claude\settings.json'),
    '--no-chrome',
    '--tools', 'Agent,Read,Write,Edit,Glob,Grep,Bash,WebFetch,WebSearch',
    '--allowedTools', 'Agent(geo-backend),Agent(geo-frontend),Agent(geo-qa),Read,Write,Edit,Glob,Grep,WebFetch,WebSearch,Bash(npm *),Bash(npx *),Bash(node *),Bash(dotnet *),Bash(git status*),Bash(git diff*),Bash(python *),Bash(py *)'
)
if (-not $Interactive) {
    # Avoid Claude's global background-jobs directory and persistent session files.
    # File/tool permissions remain enforced; operations that would prompt are denied.
    $claudeArguments += @('--print', '--no-session-persistence', '--permission-prompts', 'none', '--verbose', '--output-format', 'stream-json', '--forward-subagent-text')
}
$claudeArguments += $implementationPrompt

Push-Location -LiteralPath $projectRoot
try {
    Write-Host "Starting local Claude Code in $projectRoot (Remote Control disabled; permission mode: $PermissionMode)."
    if ($Interactive) {
        & $claudeExecutable @claudeArguments
    } else {
        $logDirectory = Join-Path $projectRoot 'dist\claude-handoff'
        New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
        $logPath = Join-Path $logDirectory ('implementation-' + [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ') + '.jsonl')
        Write-Host "Local execution log: $logPath"
        & $claudeExecutable @claudeArguments | Tee-Object -FilePath $logPath
    }
    $claudeExitCode = $LASTEXITCODE
} finally {
    Pop-Location
}
exit $claudeExitCode
