# GeoAssets — Product Design Review

حزمة تحليل أعمال عربية للنطاق الأصلي لنظام إدارة الأصول الجغرافية، محدثة وفق إجابات Q-01 إلى Q-22 ومراجعة العميل SRC-03 وقراراته المعتمدة.

**BA v0.3 معتمد في SRC-04. Product Design v0.2 مقدم للمراجعة؛ الهندسة والتنفيذ محجوبان.**

## Product Design — current review

- [Product Design v0.2](docs/product-design/README.md): الرحلات والشاشات والحالات وPD-D01 إلى PD-D08 وتغطية التصميم.
- [النموذج التفاعلي](docs/product-design/prototype/index.html): افتحه محليًا بعد تنزيل الملفات؛ لا Build أو Server مطلوب. الدخول والحفظ والبيانات والخريطة محاكاة تصميم، وليست تطبيقًا فعليًا.
- [مراجعة التصميم والتقييم العملي](docs/product-design/Design-Review.md): 30 فحصًا للنموذج، وفشل وتصحيح وإعادة فحص موثقة، وحالة إلزامية NOT RUN لم تتحول إلى PASS. كل اختبارات قبول التطبيق غير منفذة.
- [موافقة BA](docs/sources/Client-Approval-BA-v0.3.md) و[البوابات الحالية](docs/Approval-Checklist.md).
- [المنهجية العامة القابلة للنقل](docs/process/LIFECYCLE-CORE.md) و[ربط GeoAssets](docs/process/DELIVERY-LIFECYCLE.md).

## Project backlog

[GitHub Project](https://github.com/users/Xsamii/projects/1) مرتبط بالمستودع: 12 Epics و29 Stories و59 Tasks وعيبا تصميم موثقان. Epics المراحل ليست Features إضافية؛ تبقى Features البيزنس تسعًا. BA معتمد، وProduct Design للمراجعة، وأعمال التطبيق محجوبة بالبوابات التالية لا بسبب BA المغلق.

راجع [دليل الـ Backlog وروابط القصص والمهام](docs/Project-Backlog.md) أو [فهرس العناصر](docs/backlog/issue-index.json). الوصول للمشروع والمستودع خاص.

لا يوجد تطبيق منفذ أو تصميم منتج/قاعدة بيانات معتمد أو تقنية معتمدة في هذا المستودع. لا يبدأ Product Design أو Implementation قبل اعتماد Business Owner لمخرجات BA. خيارات التقنية السابقة كانت نقاشًا أوليًا فقط.

## ترتيب المراجعة

1. [Business Analysis v0.3](GeoAssets-Business-Analysis-v0.3.md): النطاق، 9 Features، 36 متطلبًا وظيفيًا، قاموس البيانات، الصلاحيات، 30 قاعدة أعمال و11 متطلبًا غير وظيفي.
2. [Decision Register](docs/Decision-Register.md): 10 قرارات أعمال معتمدة وأثرها وفروقها عن التوصيات القديمة، وبنود الهندسة/تصميم المنتج المؤجلة.
3. [Acceptance Criteria](docs/Acceptance-Criteria.md): 57 معيار قبول، تشمل الحقول والنمو والسلوك المعتمد، دون ادعاء تنفيذ الاختبارات.
4. [Traceability Matrix](docs/Traceability-Matrix.md): الربط من مصادر العميل إلى المتطلبات والقواعد والمعايير، ونتيجة كل استفسار.
5. [Approval Checklist](docs/Approval-Checklist.md): BA المعتمد وبوابات اعتماد التصميم والهندسة اللاحقة.

6. [Delivery Lifecycle](docs/process/DELIVERY-LIFECYCLE.md): الحالات وReady/Done والتتبع والعيوب وإعادة الاختبار والجاهزية للإصدار.
7. [Skill Evaluation](docs/process/SKILL-EVALUATION.md): تقييم سلوكي وجودة/وقت/تكلفة؛ لا نتائج عملية مختلقة.
8. [Time Tracking](docs/process/TIME-TRACKING.md): سجل زمني مرصود من بدء الالتقاط، وفصل الفترات التاريخية غير المسجلة.

## المصادر والأرشيف

- [Original Brief](docs/sources/Original-Business-Brief.md): إعادة تنظيم متطلبات الرسالة الأصلية، وليست نسخة حرفية من المحادثة.
- [Client answers](docs/sources/Client-Answers-Q01-Q22.txt): النص المرفق كما قدمه المستخدم دون تعديل.
- [Client review SRC-03](docs/sources/Client-Review-v0.2-Decisions.txt): الرسالة المرفقة دون تعديل؛ اعتماد قرارات وليس اعتماد المرحلة.
- [Client approval SRC-04](docs/sources/Client-Approval-BA-v0.3.md): اعتماد BA v0.3 والمخرجات المرتبطة والسماح بـProduct Design فقط.
- [v0.2 immutable snapshot](https://github.com/Xsamii/geoassets/tree/db6834380c7cd166414ac9cf43a790ae0e3fea59): النسخة السابقة كاملة.
- [v0.1 archive](docs/archive/GeoAssets-Business-Analysis-v0.1.md): النسخة السابقة؛ لا تستخدم كخط أساس حالي.
- [Prior discussion notes](docs/archive/Prior-Discussion-Notes.md): سجل موجز لمقترحات الكيانات والتقنيات الأولية السابقة، غير معتمدة.
- [Future scope proposal](GeoAssets-Proposed-Scope-Changes.md): المقترح السابق للصيانة والمخزون؛ خارج النسخة الحالية.
- [Change log](CHANGELOG.md): ملخص تحديث الحزمة.
- [Document review report](docs/Document-Review-Report.md): نتائج مراجعة الحزمة وحدودها؛ لا يمثل اختبار تطبيق.

## تعليمات وWorkflows وSkills المشروع

- [Implementation and testing skills catalogue](docs/Skills-Catalog.md): سبع Skills محلية داخل `.agents/skills`، تشمل مصادر مثبتة الإصدار من OpenAI وMicrosoft وSuperpowers، وإرشادات GeoAssets للتنفيذ والقبول. وجودها لا يغير حالة اعتماد BA.

- [Project instructions](docs/process/INSTRUCTIONS.md): تعليمات التعاون الخاصة بالمشروع، موثقة ضمن هذه الحزمة.
- [Analysis workflow](docs/process/WORKFLOWS.md): سير إعداد ومراجعة وتحويل التحليل لخط أساس معتمد.
- [Skills and tooling inventory](docs/process/SKILLS-AND-TOOLS.md): بيان ما استخدم وما لم ينشأ، دون ادعاء وجود Skills غير مستخدمة.

هذه الملفات توثق تعليمات المشروع وسير عمله؛ لا تتضمن إعدادات الجهاز أو بيانات المصادقة. أضيفت وثائق العملية عند إعداد التحليل، وأضيفت لاحقًا Skills التنفيذ والاختبار بطلب المستخدم مع المصادر والتراخيص.

## نسخة المشاركة

حزمة التسليم الحالية في GitHub Release `product-design-v0.2-review`؛ تبقى نسخ BA السابقة snapshots تاريخية قبل موافقة SRC-04. يمكن أيضًا تنزيل المستودع من **Code → Download ZIP**. افتح ملف النموذج محليًا للتفاعل، وREADME لقراءة حدود الأدلة؛ لا حاجة لبناء تطبيق.

## بوابة المرحلة التالية

الخطوة التالية مراجعة Product Design v0.2 وقراراته المقترحة واعتماد إصدار محدد قبل Engineering Planning & Solution Design. لا يبدأ Implementation قبل اعتماد المراحل المطلوبة؛ نجاح النموذج ليس موافقة أو قبولًا للتطبيق.
