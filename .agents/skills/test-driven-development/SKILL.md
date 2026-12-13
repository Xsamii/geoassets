---
name: test-driven-development
description: Implement or fix approved application behaviour with a meaningful failing test, a minimal change, and regression verification. Use for executable business logic, not prose-only edits.
---

# Test-driven development

Adapted from `obra/superpowers`, MIT. See [LICENSE](LICENSE) and the repository's [skill catalogue](../../../docs/Skills-Catalog.md) for the pinned source and adaptation notes.

Before application work, use the approved requirements and the current task scope. Installing this skill does not approve GeoAssets BA or select its technology.

1. Name the observable behaviour and FR/AC reference. Use an approved decision for any previously open DR; do not encode a recommendation as fact.
2. Read [writing-good-tests.md](writing-good-tests.md) when creating tests or introducing doubles. Derive expected values independently of the implementation.
3. Write the smallest test that catches a meaningful wrong branch, missing side effect, authorization failure or boundary error. Prefer real components at the boundary whose behaviour matters.
4. Run the test before the fix. Confirm failure is caused by missing/wrong behaviour, not missing dependencies or a broken fixture. A passing characterization test is useful for existing code but is not evidence of a failing regression.
5. Make the smallest scoped change that satisfies the behaviour; rerun the test and relevant regression checks.
6. Refactor while preserving passing results. Run the established checks appropriate to the affected area before a completion claim and report any failures or checks not run.

Preserve existing work. Do not delete or rewrite working code merely because it preceded a test. For a bug, add a regression test and fix its cause. Avoid tests that mirror implementation helpers, assert source wording, or verify trivial forwarding. Documentation/configuration-only work can use an appropriate validation check without inventing application tests or an additional approval round.

For GeoAssets concurrency and spatial rules, use integration tests capable of exercising the real constraints; mocks alone cannot prove uniqueness, last-admin preservation, geographic distance or transaction outcomes.
