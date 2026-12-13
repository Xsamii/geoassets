# Reusable Product Design System v0.1

**Review design specification**, not a shipped component package or a new Skill. [tokens.css](design-system/tokens.css) is shared by the GeoAssets prototype and an unrelated [RoomBook specimen](../process/evaluations/room-book-specimen.html). Names/thresholds/roles/coordinates belong in each project's bindings, not in the reusable token file. Visual approval is separate from automation.

## Principles and tokens

Operational content leads; no marketing hero, dashboard figures invented as real data, paid fonts or decorative motion. One background/surface/ink/muted/border/action pair, semantic danger/warning, system Arabic-capable fonts. Light/dark uses the same semantic names; brand-specific action overrides must retain contrast. Font base16px, line-height1.7; headings24–30/20–22/16–18px; metadata12–14px, not critical instructions. Spacing scale4/8/12/16/24/32px; control radius8px, panel12px; 1px borders; 44px minimum touch target and at least8px separation where possible. Do not shrink mandatory text to force a fit.

| Component | Anatomy / states / rule |
|---|---|
| Navigation | Product identity, active page `aria-current`, language/sign-out; semantic reading order. Side rail on large screens, reachable horizontal navigation on phone; no obscured focused control |
| Page heading | One h1, concise subtitle, primary action and secondary refresh; no giant title/empty band pushing the main workspace below the fold |
| Button | Primary/secondary/danger with label, hover/press/focus/disabled/busy states. Generic press transforms must not replace map marker positioning. Icon-only controls require localized names |
| Form field | Visible label linked by for/id, required marker and guidance, field/summary error, preserved values. Body input16px on phone; numeric/date IDs readable LTR; placeholder does not replace label |
| Filters | Search/basic filters and optional date group, explicit Apply/Clear. Drawer reveals all fields and active criteria; query/loading/empty/failure states distinguished. Shared criteria is a project binding, not a universal assumption |
| Data list | Desktop table or phone cards; identifier/title/status/action; allow long Arabic/English strings. Pagination/complete-result count explicit; do not hide items to pass overflow tests |
| Indicator | Figure + label + population/scope; zero legitimate. Never imply a filtered total is global or invent trends/percentages |
| Workspace + context panel | Primary interactive canvas dominates; context preview/results secondary, collapses/stacks on phone. Toolbar in a separate strip so controls do not cover data targets; empty/unavailable state includes alternate route |
| Status | Text + symbol + color. Semantic meaning supplied by domain; shape cannot be the only accessible name |
| Preview / details | Named selected item and identifier, metadata, action to full details, close/return preserving applicable context. Invalidate stale preview excluded by filter/deletion |
| Dialog / outcome | Explicit title, cancel/confirm, initial focus/focus return, Escape where safe, pending/confirmed/rejected/unknown differentiated. No success inferred from send or toast alone |
| Error / loading | Role alert for actionable failure, live status for result; no blank canvas that appears complete. Do not make multiple animated regions or remove information under reduced motion |

Keyboard: DOM reading order and Tab order must agree. Visible focus and native button/label/dialog semantics. RTL/LTR use logical padding/border/inline positions; identifiers may be LTR. Color contrast must be reviewed for actual rendered states; use3:1 non-text/focus and4.5:1 normal text targets as design guidance, not a claimed formal certificate. Real devices/screen reader remain separate verification.

## GeoAssets bindings — PD v0.3

BA/DR unchanged. S-02 now prioritizes the map **before** summary cards on desktop and phone. Heading/review chrome remain concise; global indicators and full distributions follow. At1440px the map workspace uses the available content width and at least440px map canvas; context panel260–300px. At narrow widths it stacks, with a320px canvas and a dedicated toolbar, expandable filters, then preview/results and global summaries. No full-screen trap or map overlay covers markers. List/detail remain reachable if map fails. These are review layout choices, not changes to business performance criteria.

PD-D01/02 are refined, not treated as finally approved by SRC-05. Status binding: good circle/green, maintenance diamond/amber, out-of-service square/red, always text. All indicator counts remain global; map filters are shared with list. Map is still a local illustrative plan with no real geography. Geographic tiles, real marker density, overlapping coordinates and touch/scroll need actual application/GIS/device tests in TC-28/29/42/51/52, currently NOT RUN.

## Transfer and review procedure

1. Copy/reference tokens and replace project bindings/brand as appropriate; no GeoAssets AC/roles/map assumptions copied.
2. Review high-risk states and two directions/phone/desktop; preserve actual failed screenshots and scoped fixes.
3. Execute specimen/prototype checks; record exact sources/runtime/hash, counts and limits.
4. Inspect the visible result separately and request final product visual review. Automated green is not visual approval or real app acceptance.

RoomBook deliberately uses rooms/reservations and a different action color; it shares token/primitive names, not asset conditions or Saudi boundaries. This verifies a concrete design artifact can consume the shared system. It does not prove every component is production-ready or independently establish design quality/time savings.
