# GeoAssets — Proposed Business Scope Changes

> **Future enhancements only.** Current delivery is the original scope clarified in [Business Analysis v0.3](GeoAssets-Business-Analysis-v0.3.md). This earlier expansion proposal is historical context, not an approved implementation plan.

**Purpose:** Extend the original geographic asset register with maintenance management and supporting inventory management.

**Status:** Proposal for client review. These additions are not part of the original confirmed requirements until agreed by the client.

**Client clarification — 13 December 2026:** The current delivery is limited to the original GeoAssets Business Brief. Maintenance and inventory remain future enhancements; the client's answers indicate preliminary future direction only. Complete and obtain approval of Business Analysis outputs before starting design or implementation. See [the current Business Analysis draft](GeoAssets-Business-Analysis-Draft.md).

## 1. Original Scope Retained

The following requirements remain the foundation:

- Asset registration, editing, deletion, and viewing.
- Asset categories and the three asset conditions: good, needs maintenance, and out of service.
- Geographic location selection and interactive map browsing.
- Search, filtering, and warnings about nearby potential duplicates.
- Dashboard totals by asset category and condition.
- Administrator and read-only viewer access.
- Arabic and English interface, desktop and mobile browser support, and access controls.
- Initial planning scale of 50 users and 10,000 assets in Saudi Arabia.

## 2. Proposed Addition: Maintenance Requests

Allow users with appropriate permissions to report problems against an existing asset.

Suggested information:

- Request number and linked asset.
- Problem description and optional photos.
- Priority.
- Reporter and reporting date.
- Request status.
- Review outcome and reason if rejected or cancelled.

Suggested workflow: **Submitted → Under Review → Accepted or Rejected**. An accepted request can lead to a work order. Cancellation rules should be agreed.

## 3. Proposed Addition: Maintenance Work Orders

Manage corrective maintenance from assignment through completion.

Suggested information:

- Work-order number and linked asset.
- Related maintenance request, where applicable.
- Work description and priority.
- Assigned technician or team.
- Planned and actual start and completion dates.
- Progress, findings, work performed, and completion photos.
- Materials used.
- Resulting asset condition and closure details.

Suggested workflow: **Open → Assigned → In Progress → Completed → Closed**, with controlled cancellation where required.

Business rules:

- An asset may have multiple maintenance requests and work orders over time.
- For the initial release, each work order should relate to one asset; multi-asset orders require separate agreement.
- Asset condition and work-order status are separate. For example, an asset may be out of service while its work order is in progress.
- Completing work must capture the resulting asset condition; closing an order must not automatically mark the asset as good.
- Completion and closure may be performed by different roles if supervisor review is required.
- Record work-order changes and responsible users for accountability.

## 4. Proposed Addition: Spare-Parts Inventory

**Assumption requiring confirmation:** Inventory means spare parts and consumables used for maintenance. It does not mean field asset counting or verification.

Suggested capabilities:

- Maintain an item catalogue with item code, name, description, and unit of measure.
- Manage warehouses or stock locations.
- Record opening stock, receipts, issues, returns, transfers, and adjustments.
- Show quantities available by item and stock location.
- Link materials issued for maintenance to a work order.
- Record actual material consumption and unused material returns.
- Set minimum stock levels and identify items below those levels.
- Maintain a traceable stock-movement history.

Business rules:

- Installed assets and spare-parts stock are distinct records.
- Stock balances must be supported by recorded movements rather than unrestricted quantity edits.
- Adjustments require a reason and an authorized user.
- Issue, consumption, and return handling must avoid counting the same material twice.
- Units of measure, negative-stock policy, and any reservation process require agreement.

Purchasing, supplier management, accounting integration, and inventory valuation are separate scope decisions.

## 5. Proposed Changes to Roles and Permissions

The original two-role model should be reviewed to support the new responsibilities.

| Role or responsibility | Suggested access |
|---|---|
| Administrator | Manage configuration, users, permissions, and asset records |
| Viewer | View permitted records, maps, and indicators |
| Maintenance supervisor | Review requests, assign work, and approve closure |
| Technician | View assigned work and record progress, findings, and completion |
| Storekeeper | Manage authorized stock receipts, issues, returns, and adjustments |

These are proposed responsibilities, not a requirement for five separate user groups. One person may hold multiple responsibilities. The client must confirm who may report issues and which records each role can view.

## 6. Proposed Dashboard Additions

Retain the original asset indicators and add:

- Maintenance requests by status and priority.
- Work orders by status.
- Overdue work orders, based on agreed target dates.
- Assets with open maintenance work.
- Items below minimum stock levels.

Maintenance cost indicators can be added if labour rates, material costs, and calculation rules are included in the agreed scope.

## 7. Proposed Entity and Relationship Additions

These are business entities for discussion, not a finalized database design.

| Entity | Purpose and principal relationships |
|---|---|
| Maintenance Request | Belongs to an asset and records its reporter; may result in a work order |
| Work Order | Belongs to an asset; may reference a request; has assigned users or a team |
| Work Order Activity | Belongs to a work order and records work, findings, and progress |
| Inventory Item | Defines a spare part or consumable |
| Stock Location | Identifies where inventory is held |
| Stock Movement | Records quantity changes for an item at a stock location; may reference a work order |
| Work Order Material | Links a work order to required, issued, consumed, and returned materials |

The relationship between work-order materials and stock movements must ensure each physical stock change is recorded once. Additional team and attachment entities depend on the agreed workflows.

## 8. Recommended Delivery Sequence

1. **Asset foundation:** Deliver the original register, categories, map, duplicate warnings, permissions, and dashboard. Confirm whether initial data import is required.
2. **Corrective maintenance:** Add requests, work orders, assignments, completion, closure, and maintenance history.
3. **Supporting inventory:** Add spare parts, stock locations, movements, and work-order material tracking.
4. **Optional future extensions:** Preventive maintenance schedules, recurring work orders, purchasing, suppliers, and detailed cost reporting.

If maintenance and inventory must be available at launch, include them in the initial delivery baseline and revise effort, timeline, and acceptance criteria accordingly.

## 9. Decisions Required from the Client

1. Does maintenance cover corrective repairs only, or preventive maintenance as well?
2. Who may submit maintenance requests, and is review required before creating work orders?
3. Can supervisors create work orders directly without a request?
4. Are technicians internal employees, contractors, or both?
5. Is supervisor approval required to close completed work?
6. Does inventory mean spare parts and consumables, field asset verification, or both?
7. How many stock locations are needed, and are transfers and reservations required?
8. Should the system block transactions that would create negative stock?
9. Are purchasing, suppliers, labour costs, material costs, or accounting integration required?
10. Are notifications, offline field work, or external-system integrations required?
11. Which capabilities are required at launch, and which can follow later?

## 10. Business Scope Summary

The proposed product expands from a geographic asset register into an asset and maintenance management system with supporting spare-parts inventory. It remains aligned with the original goal of tracking public assets and their condition, while adding operational workflows, responsibilities, and data requirements that need explicit client agreement.
