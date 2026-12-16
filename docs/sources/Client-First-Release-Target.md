# SRC-09 — First-release delivery target

Recorded15December2026 from the user's message:

> خلي اول release تطلع في 5 ايام عمل باعتبار ان يوم العمل 8 ساعات

Planning direction: target the first runnable application release at the end of five working days, eight hours per day (40 scheduled hours). Day1 starts after explicit G3 approval and availability of the agreed execution environment; no calendar start date or working-week pattern has been supplied.

This replaces the earlier illustrative six-hour workday assumption. It is a requested delivery target, not measured throughput, actual effort, application acceptance or permission to start Implementation. The full approved BA/DR/AC scope and required evidence remain unchanged. A partial first delivery must be explicitly identified and reviewed; it cannot make deferred mandatory requirements PASS or declare the complete application ready.

The previous40-task forecasts remain estimates rather than being divided or reduced to match a deadline. #100 remains the engineering approval gate.

The user then explicitly selected the limited first-delivery option:

> إصدار أولي: الدخول، التصنيفات، تسجيل الأصول، الخريطة والتقارب؛ واستكمال الباقي لاحقًا

This confirms a phased first-release direction, not full-product completion in40hours. R0.1 scope/daily allocations and explicit later work are recorded in the existing delivery plan. No application has been implemented or accepted; deferred mandatory requirements remain unmet until delivered and verified. The first-release timing/scope direction does not supply G3 approval.

## Clarification16December2026

The user asked for the basis of the40-hour calculation and the missing search method in the daily plan. The requested capacity is5×8hours; the equal daily allocations were not derived from an independent R0.1 effort forecast. This planning gap is now explicit in the model and delivery plan, without inventing velocity or scaling full-parent estimates. The plan now links/describes normalized PostgreSQL substring name/number search (deferred from R0.1) and PostGIS proximity search (included). Asking about the method does not itself move text search into the first release or authorize implementation.

## Subsequent direction — SRC-10

The later [explicit instruction](Client-R01-Estimate-and-Search.md) adds name/asset-number search and requests actual release-slice estimates. It supersedes the earlier text-search deferral and missing-estimate state above, while preserving their history and the original40-hour target. Current forecast/recommendation is in Delivery-Plan.md; implementation still requires G3.
