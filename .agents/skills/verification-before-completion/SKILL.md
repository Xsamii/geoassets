---
name: verification-before-completion
description: Verify the evidence behind an application build, fix, test result or acceptance claim before reporting completion or marking its task done.
---

# Verification before completion

Adapted from `obra/superpowers`, MIT. See [LICENSE](LICENSE) and [provenance](../../../docs/Skills-Catalog.md).

Choose evidence that matches the claim:

| Claim | Evidence |
|---|---|
| Build succeeds | Relevant build command completed successfully |
| Tests pass | Actual test command, result, failure/skip counts and affected scope |
| Defect fixed | Original reproduction or meaningful regression now passes |
| User story accepted technically | Approved AC references mapped to observed results, plus relevant error and authorization cases |
| Performance target met | Results under the documented, agreed measurement conditions |
| BA approved | Real Business Owner approval of a specific version; technical test results cannot supply this |

Run the needed checks against the final changed state and inspect exit codes and complete results. Reuse valid evidence when no subsequent change affects it; do not repeat expensive suites only to satisfy ceremonial wording. Broaden testing when a new failure, shared dependency or unresolved risk makes it relevant.

Report the command or method, result and practical limits. A lint pass does not establish a successful build. A screenshot does not establish correct persistence. A mocked boundary does not prove database concurrency or real map-provider availability. Browser emulation does not prove every supported physical device works.

An approved exception does not satisfy a failed or unrun mandatory requirement. Keep it unmet until verified, or record an explicit Business Owner scope change with updated specifications and traceability; a test-report waiver alone cannot change the requirement.

Keep **passed**, **failed**, **blocked**, **not run**, and **not applicable** distinct. Do not mark a project task done based on an authored test file, another agent's unsupported claim or a guessed result. Mention unrelated failures discovered during the selected checks without silently expanding into an unrelated rewrite.
