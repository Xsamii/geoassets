---
name: geoassets-implementation
description: Implement an approved GeoAssets user story or task while preserving requirement traceability, current scope, geographic invariants and account safeguards. Use after BA approval and the relevant design decisions.
---

# Implement a GeoAssets story

## Establish the permitted work

Read the task and parent story, [BA](../../../GeoAssets-Business-Analysis-v0.3.md), [decisions](../../../docs/Decision-Register.md), and [approval record](../../../docs/Approval-Checklist.md). Use the current approved versions if they supersede these. DR-01 through DR-10 are approved in SRC-03; BA v0.3 itself still awaits approval. Installing skills or creating tasks does not authorize Product Design or Implementation.

If BA remains unapproved, continue requested analysis/tooling work and identify what blocks application implementation. Do not ask for approval already recorded in the session or project. If a particular unresolved decision affects the task, identify its DR and finish independent authorized work while it is resolved.

## Deliver a vertical behaviour

1. Identify the FR/BR/AC references and relevant permissions. Read the actual approved architecture and existing project manifests; no stack is approved merely because a framework skill exists.
2. Choose focused changes spanning the UI/service/persistence boundaries required by the story. Follow the existing architecture; do not scaffold unrelated modules.
3. Apply [test-driven-development](../test-driven-development/SKILL.md) for meaningful business behaviour. Load [aspnet-core](../aspnet-core/SKILL.md) only if ASP.NET Core is actually selected. Use equivalent approved-stack guidance otherwise.
4. Exercise the most relevant invariants below. Treat error handling as product behaviour governed by the approved decisions, not an excuse to add offline mode, notifications or background-review workflows.
5. Use [geoassets-acceptance-testing](../geoassets-acceptance-testing/SKILL.md) for story verification and [systematic-debugging](../systematic-debugging/SKILL.md) for failures. Record evidence with the task and requirement references.

## Invariants that change implementation decisions

- A viewer reads all nondeleted assets and indicators but cannot mutate assets, categories or accounts. Account stopping/role changes apply from the next protected request, including an existing session.
- Preserve at least one active administrator under concurrent changes. An administrator cannot stop themselves or change their own role. Usernames are 3–30 English letters/digits or dot/hyphen/underscore, unique without case sensitivity across active and stopped accounts. Full Name is required, up to 100 characters in any language. Username changes are not required. Passwords remain case-sensitive; administrators set new-account passwords and reset other users, including other administrators. No forced first-login change, self-service change or email/SMS recovery is required. Accounts are not permanently deleted.
- Asset number/date are generated and immutable; never reuse a deleted asset number. Names may repeat. Require name/category/status/location, enforce 100/1000-character bounds using the approved text policy, and keep notes/photo optional.
- A nondeleted asset in the condition “out of service” is still active for listing, indicators and proximity. A soft-deleted asset is excluded from every operational view/check but still prevents deleting its referenced category.
- Each asset has one flat category with Arabic/English names required, each up to 50 characters and unique within its language. Trim outer name whitespace; reject mandatory whitespace-only values. Do not apply search normalization to category uniqueness. Preserve reference integrity under category-delete/asset-create races.
- Asset location is a map-selected point inside or on the agreed Saudi boundary, with no unapproved outside tolerance. Compare proximity at <=10 metres with nondeleted assets of the same category; recheck location/category edits, excluding self. A successful warning can be bypassed without a reason. A required check that fails blocks saving temporarily, keeps available input and allows retry.
- One optional JPG/PNG image up to and including 5,000,000 bytes. Do not silently discard it or remove a previous image when replacement fails; follow the final DR-03 decision.
- For search only, ignore English case, treat أ/إ/آ/ا, ى/ي and ة/ه as equivalent and ignore diacritics/tatweel without changing original text. Combine filters with AND; empty search adds no constraint. Date bounds are inclusive by Asia/Riyadh local day, allow one bound and reject reversed ranges. Keep search/list/map results aligned. Dashboard totals are global nondeleted totals at open/refresh; no live update, dashboard filters or drill-down required.
- Arabic is default, interface direction follows the selected language, preference is device-local, raw asset text stays as entered, dates are Gregorian DD/MM/YYYY in Asia/Riyadh.

Maintenance, inventory, SSO, imports/exports, bulk operations, deleted-record restoration and full business audit history remain outside the current scope. Framework references may mention such capabilities; that does not add them to the task.

Plan for growth from 50 accounts/10,000 assets to 250 accounts/50,000 assets without redesigning the core architecture; neither count implies concurrency or a ceiling. Mandatory response targets apply to the initial size; measure/document the larger size without inventing a new mandatory target. Use the delivery lifecycle for task state and defect handling, and record actual work/review/correction time under the time-tracking method.
