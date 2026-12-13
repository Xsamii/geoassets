---
name: systematic-debugging
description: Investigate application bugs, failing tests, build failures or performance regressions by reproducing the issue, tracing evidence to its cause and validating a focused fix.
---

# Systematic debugging

Adapted from `obra/superpowers`, MIT. See [LICENSE](LICENSE) and [provenance](../../../docs/Skills-Catalog.md). This is a self-contained adaptation; it does not require the Superpowers plugin or its subagent tools.

1. Capture the actual error, reproduction steps, environment and affected requirement. Distinguish a product defect from a missing runtime, invalid test fixture, unavailable external service or unapproved expectation.
2. Reproduce narrowly and inspect recent changes. Trace inputs from UI through request handling and persistence to locate the first incorrect value or state. Add temporary, scoped diagnostics when needed; exclude credentials and private images/notes from output.
3. Compare a working path with the failing one. Form a specific hypothesis and test one meaningful change at a time.
4. When a product defect is established, use [test-driven-development](../test-driven-development/SKILL.md) to reproduce it and implement the smallest fix consistent with approved behaviour.
5. Rerun the reproduction and relevant regressions. Use [verification-before-completion](../verification-before-completion/SKILL.md) to state what the evidence actually proves.

If repeated attempts provide no new evidence, change the investigation strategy: reduce the reproduction, inspect another boundary, or document the missing information. Escalate a genuine business ambiguity or required architecture change with concrete evidence; do not impose an arbitrary number of attempts or request permission for routine reversible investigation.

GeoAssets examples worth separating: basemap outage versus invalid asset point; failed save versus unknown save result; stale edit versus authorization revoked on the next request; duplicate submission versus intentional creation after a proximity warning. Do not weaken acceptance criteria merely to turn a failing test green.
