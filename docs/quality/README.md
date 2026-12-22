# Evidence ledgers and planned tests

Latest palette follow-up: [PAL-20261221](evidence/PAL-20261221/results.json), linked #105 / PR #108. Node24 build and live source delivery passed; light/dark computed-color browser checks are blocked/NOT_RUN. The earlier REC report describes its own source snapshot, not a retest of the newer palette repair.

- [Acceptance-Coverage.csv](Acceptance-Coverage.csv): none of the 57 mandatory criteria is complete. Selected subcase evidence is labelled Incomplete; untouched criteria remain Not run.
- [Test-Runs.csv](Test-Runs.csv): real isolated API run: 22 PASS / 1 mandatory skip (NOT_READY); 14 client/harness/reporter tests and 16 independent domain fixtures passed; frontend build passed. [Sanitized results and source digests](evidence/REC-20261221/results.json) distinguish their scopes. Browser discovery is NOT_RUN; trusted HTTPS is blocked and the user chose to continue with that limitation.
- [Skill-Evaluations.csv](Skill-Evaluations.csv): bounded actual self-review/negative-runtime/cross-project evaluations, not an independent benchmark or causal savings claim.
- [Prototype evidence](../product-design/Design-Review.md):37 GeoAssets checks +1 RoomBook design-specimen check in PD v0.3; distinct from application AC.
- [Engineering document checks](../engineering/evidence): OpenAPI schema/declared policies/estimate math/traceability/links/unchanged approved definitions/Skill packaging; no security/DB/performance execution.
- [Time ledger](../tracking/Time-Log.csv): observed intervals versus unknown effort; engineering Task estimates remain estimates.

An approved exception does not make an unmet mandatory requirement complete. Explicit BO scope-change decision and updated specification/AC/traceability are required to change mandatory scope. Visual approval and engineering approval remain separate from automated checks.

Recovery issues: [#104](https://github.com/Xsamii/geoassets/issues/104), UI [#105](https://github.com/Xsamii/geoassets/issues/105), harness [#106](https://github.com/Xsamii/geoassets/issues/106), evidence reconciliation [#107](https://github.com/Xsamii/geoassets/issues/107). Prior unconfigured outputs under implementation evidence remain historical NOT_RUN evidence. No physical-device, provider, performance, Compose or owner acceptance is inferred.
