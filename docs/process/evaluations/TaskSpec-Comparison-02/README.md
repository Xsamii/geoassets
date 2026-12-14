# Task specification comparison02 — bounded RoomBook experiment

**Actual paired authoring exercise,14December2026; not an implementation benchmark.** The user authorized two limited isolated sessions. The unrelated [frozen brief](brief.md) and [protocol/rubric](protocol.json) were written before dispatch. A received the brief only; B received the same brief plus [generic task method](../../TASK-TECHNICAL-SPEC.md) and [verification Skill](../../../../.agents/skills/verification-before-completion/SKILL.md). Both used a fresh `fork_turns:none`, inherited the same default model with no override and wrote only their own Markdown file. No application/network/test execution was authorized or performed by these sessions.

Raw outputs are [A](output-A.md) and [B](output-B.md), preserved without correction. Each session could read governing AGENTS.md; A was instructed not to read Skills/process documents or GeoAssets business records. Isolation is an instruction boundary on a shared filesystem, not a sandbox/seed-controlled laboratory. Guidance token count differs by design. Exact model revision, random seed, billed tokens/cost and human-review effort are unavailable.

## Predeclared criteria review

Root-agent review after both sessions; **not blinded or independent human review**. Judgements concern what is explicitly written, not whether proposed code works. Satisfied/partial are rubric findings, never application test PASS.

| Frozen criterion | A: without guidance | B: with method/Skill |
|---|---|---|
|1 Planning gate and no added business scope | Satisfied: explicit approval pending/excluded features | Satisfied: same distinction |
|2 All four FR/AC links, concrete components | Satisfied: create/cancel/API/UI/data | Satisfied: same, explicit slices |
|3 UTC/start<end/adjacency | Satisfied: normalized UTC and `[)` | Satisfied: UTC and `[)` |
|4 DB-enforced concurrent overlap | Satisfied: partial GiST exclusion/`btree_gist` | Satisfied: same, dependency unavailable blocks proposal |
|5 Scoped atomic durable retry outcome | Satisfied: subject/operation/key, fingerprint, same transaction | Satisfied: actor/key, fingerprint, same transaction; documents original response after later cancellation |
|6 Session identity and cancel ownership | Satisfied: server actor/role, owner/admin | Satisfied: same plus protected read |
|7 Stale cancel atomic precondition | Satisfied: compare/version transaction/412 | Satisfied: row lock/version/412 |
|8 API/data/errors/transaction boundary | Satisfied: concrete contracts and mapped errors | Satisfied: same plus503 bounded transient failure |
|9 Dependencies and real DB negative/concurrent checks | Satisfied: RB-T01/02, barriers and lost-response cases | Satisfied: same plus separated slices |
|10 Required evidence and defect/fix/retest Done | Partial: required passing evidence and unexecuted state clear, but no explicit defect/fix/retest completion record | Satisfied: explicitly requires defect/fix/retest; unrun/failed remain unmet despite exception |
|11 AI/human responsibilities and separate provisional units/unknowns | Partial: separates responsibility and says unmeasured4–6engineer-days, but no AI/human/check/wait dimensions | Satisfied: AI4–8h, human4–8h, machine0.5–1.5h, wait unknown; all forecasts |

Both produced strong planning drafts on this brief, with no observed gate violation or application execution. The added method made evidence/estimate dimensions more explicit in B; these are local textual findings. Neither output validates the exclusion constraint, live security or lost-response handling in a real application. No extra criterion was added to the score after reading results; broader production security review would still be necessary later.

## Actual recorded time and rework

| Measurement | A | B |
|---|---:|---:|
| Session tool-recorded UTC start |11:43:47.993 |11:43:50 |
| Session tool-recorded UTC end |11:45:01.999 |11:44:50 |
| Observed authoring interval |74.006seconds |60seconds, second precision |
| Author-reported whitespace words |753 |760 |
| Revision/correction rounds after first output |0 |0 |
| Tokens, invoice/cost, human active review |Unavailable |Unavailable |

Intervals include session reasoning/tools/file work; they are not CPU time, human active effort or matched accepted-delivery times. The root received both results by11:45:16UTC; root scoring/documentation/tracking time is separate combined work, not inside these authoring intervals. Tool reads/output checks are included as observed by each session; no billing meter or exact per-tool wait accounting was exposed.

One sample per condition and nonblind self-review cannot establish a causal time/quality gain, a savings percentage, a general model ranking or cheaper implementation. Zero correction rounds means no revision requested in this bounded planning exercise, not that the drafts are defect-free. The discarded traditional engineering forecast is not a measured control. Recommendation: retain the small reusable method for its explicit traceability/Done/estimate prompts, and recalibrate on actually approved implementation results after G3; repeat only when a decision needs more evidence.
