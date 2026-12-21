# GeoAssets — Engineering & Product Design Review

**Current recovery - 21 December 2026:** Runnable React/.NET/PostGIS sources are under implementation, with prototype layout repair and GitHub recovery [#104](https://github.com/Xsamii/geoassets/issues/104). [Current status](docs/implementation/Progress.md), [local startup](docs/implementation/Run-Local.md), [actual evidence](docs/quality/evidence/REC-20261221/results.json). Real isolated API: 22 passed / 1 mandatory skipped (NOT_READY); client/harness/reporter: 14 passed; independent domain: 16 passed; frontend build passed. Browser execution is blocked by trusted HTTPS, as acknowledged by the user. No full mandatory criterion is complete. G3 approval-only #100 is reconciled; visual #97 and release approval remain open. Earlier planning/handoff passages below are historical.

**Implementation started — SRC-15 / 20 December 2026:** The user authorized direct implementation with actual backend/frontend/QA subagents. Application source is in [backend](backend/README.md), [frontend](frontend/README.md), and [tests](tests/README.md), with [local run instructions](docs/implementation/Run-Local.md). See [current implementation evidence](docs/implementation/Progress.md). These are source changes, not an accepted release: .NET compilation, frontend build, PostgreSQL18/API/browser/performance acceptance remain unverified until their real prerequisites/checks run. Earlier Claude handoff/review passages below are historical.

**Current stage — 20 December 2026:** [SRC-13](docs/sources/Client-G3-Approval-and-Claude-Implementation.md) records explicit G3 approval and authorizes local Claude Code implementation of R0.1 including search, without remote control. See [implementation progress](docs/implementation/Progress.md) and [Claude instructions](CLAUDE.md). Earlier pending-G3/no-implementation statements below describe the historical review baseline. Visual/UAT/release approval and application test evidence remain separate; the 16-hour target is still unsupported by the current estimate.

**Local handoff outcome:** Claude initialized but could not connect from this execution environment (DNS error 11001); it is not running and no application work is confirmed. [Launch evidence](docs/implementation/Claude-Launch.json), [ready local launcher](scripts/start-claude-implementation.ps1). No permissions or network settings were bypassed.

**أحدث هدف SRC-12:16ساعة منقضية بدل40.** [التقييم الحالي](docs/engineering/Delivery-Plan.md): نفس النطاق والفحوص يحتاج31.75ساعة مركزيًا بوكيلين؛ الهدف غير مدعوم حاليًا، ولا تعديل للتقديرات لإظهاره كنجاح. لم يبدأ التنفيذ قبل G3.

**BA v0.3 معتمد. SRC-05 يسمح بالدراسة الهندسية بالتوازي مع المراجعة البصرية. Implementation محجوب حتى اعتماد Engineering Planning & Technical Specification صراحة.**

## ابدأ المراجعة هنا

1. [Engineering Planning & Technical Specification v0.3](docs/engineering/README.md): [معالجة جميع ملاحظات العميل](docs/engineering/G3-Readiness-Review.md)، مقارنة البدائل والتخزين والخرائط، مواصفات40 مهمة، خطة AI والتبعيات والتقديرات والاختبارات والتسليم.
2. [Product Design v0.3](docs/product-design/README.md): خريطة أكثر مركزية، استغلال الشاشة، و[Design System قابل للنقل](docs/product-design/Design-System.md).
3. [النموذج التفاعلي](docs/product-design/prototype/index.html): افتحه محليًا دون build/server. بيانات ودخول وخريطة وحفظ تجريبية؛ لا تطبيق حقيقي أو مزود خرائط أو GPS/مسافات مثبتة.
4. [التقييم والتشغيل الفعلي للتصميم](docs/product-design/Design-Review.md): 37 فحص GeoAssets وفحص specimen لمشروع مختلف، لا اختبارات قبول تطبيق. المراجعة البصرية النهائية مستقلة.
5. [قواعد الانتقال/الاعتمادات](docs/Approval-Checklist.md)، [مصدر التوجيه SRC-05](docs/sources/Client-Engineering-Authorization.md)، [منهجية عامة](docs/process/LIFECYCLE-CORE.md)، [تجربة نقل RoomBook](docs/process/evaluations/RoomBook-Transfer-01.md).

## البيزنس والتتبع

- [BA v0.3](GeoAssets-Business-Analysis-v0.3.md)، [DR-01–DR-10](docs/Decision-Register.md)، [57 معيار قبول](docs/Acceptance-Criteria.md)، [التتبع](docs/Traceability-Matrix.md). تعريفات المتطلبات المعتمدة لم تتغير؛ تعديل ترتيب البوابات من SRC-05 موثق.
- [GitHub Project](https://github.com/users/Xsamii/projects/1): 103 عناصر — 12 Epics، 29 Stories، 59 Tasks، 3 design Bugs؛ تبقى Features الأعمال تسعًا. [الدليل](docs/Project-Backlog.md) و[الفهرس](docs/backlog/issue-index.json) و[التحقق الحي](docs/backlog/verification.json).
- [40 مهمة تطبيق قائمة وتفصيلها الهندسي](docs/engineering/Task-Plan.csv)، [57 TC مخططة](docs/engineering/Test-Cases.csv). جميع نتائج التطبيق **NOT RUN**؛ لا App Feature مكتمل من نجاح وثائق أو prototype.
- [Skills](docs/Skills-Catalog.md)، [التقييم العملي وحدوده](docs/process/SKILL-EVALUATION.md)، [الوقت المقاس مقابل التقديرات](docs/process/TIME-TRACKING.md)، [السجل](docs/tracking/Time-Log.csv).

## هدف أول إصدار والتسليم

هدف المستخدم في [SRC-09](docs/sources/Client-First-Release-Target.md) هو40ساعة. [SRC-10](docs/sources/Client-R01-Estimate-and-Search.md) أضاف البحث بالاسم ورقم الأصل وطلب التقدير التفصيلي:51ساعة تشمل التنفيذ والاختبارات والإصلاح والمراجعة، أو49.5ساعة منقضية بتداخل مشروط؛ المتفائل/المتحفظ35–79ساعة. التوصية7أيام عمل حتى8ساعات/يوم بعد G3؛40ساعة لا تكفي للتقدير المرجح. [الجدول والتفاصيل](docs/engineering/Delivery-Plan.md#detailed-r01-estimate--src-10-16december2026)، [تقدير كل Task](docs/engineering/R0.1-Task-Estimates.csv). التحديث في الفرع، وZIP السابق snapshot تاريخي.

## الاعتماد التالي والحزمة

المطلوب مراجعة Engineering v0.3 وقرارات ED-01–ED-12، بما فيها مقارنة البدائل ومواصفات المهام وخطة AI ومرجع الحدود ومزود البلاطات والسياسات الهندسية وظروف الأداء. [#97](https://github.com/Xsamii/geoassets/issues/97) مراجعة بصرية مفتوحة لا تحجب الهندسة. [#100](https://github.com/Xsamii/geoassets/issues/100) بوابة الاعتماد الهندسي المفتوحة قبل Implementation. لا خدمات مدفوعة أو نشر تطبيق أو إنشاء قاعدة بيانات تم هنا.

حزمة المراجعة كاملة في Release engineering-v0.3-review بعد نشرها؛ releases السابقة snapshots تاريخية. المستودع خاص، ويمكن إرسال ZIP للعميل. افتح docs/engineering/README.md أولًا ثم Prototype للمراجعة البصرية. الموافقة على استثناء لا تحول إلزامًا فاشلًا/غير منفذ إلى مكتمل؛ تغيير الإلزام يحتاج قرار نطاق صريح وتحديث BA/AC والتتبع.

دراسة [SRC-11 للتوازي](docs/engineering/Delivery-Plan.md#parallel-agent-scenario--src-11-16december2026) تقترح وكيلين بنحو32ساعة منقضية مع كامل نطاق R0.1 والبحث والفحوص، و8ساعات هامش ضمن40؛ إجمالي الأنشطة55ساعة مع التنسيق. هذا نموذج غير معاير، والمتحفظ يتجاوز40؛ G3 والتنفيذ ما زالا معلقين.
