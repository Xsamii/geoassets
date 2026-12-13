# GeoAssets — Business Analysis Package

حزمة تحليل أعمال عربية للنطاق الأصلي لنظام إدارة الأصول الجغرافية، محدثة وفق إجابات العميل على Q-01 إلى Q-22.

**الإصدار الحالي: v0.2 — مسودة للمراجعة، غير معتمدة.**

## Project backlog

[GitHub Project — Epics, Stories and Tasks](https://github.com/users/Xsamii/projects/1) مرتبط بهذا المستودع. يتضمن 10 Epics و22 User Stories و44 Tasks بعلاقات Sub-issues أصلية، مع تتبع المتطلبات ومعايير القبول. ابدأ بمراجعة BA؛ أعمال التسليم اللاحقة محجوبة حتى اعتماد Business Owner.

راجع [دليل الـ Backlog وروابط القصص والمهام](docs/Project-Backlog.md) أو [فهرس العناصر](docs/backlog/issue-index.json). الوصول للمشروع والمستودع خاص.

لا يوجد تطبيق منفذ أو تصميم منتج/قاعدة بيانات معتمد أو تقنية معتمدة في هذا المستودع. لا يبدأ Product Design أو Implementation قبل اعتماد Business Owner لمخرجات BA. خيارات التقنية السابقة كانت نقاشًا أوليًا فقط.

## ترتيب المراجعة

1. [Business Analysis v0.2](GeoAssets-Business-Analysis-v0.2.md): النطاق، 9 Features، 36 متطلبًا وظيفيًا، قاموس البيانات، الصلاحيات، 24 قاعدة أعمال و10 متطلبات غير وظيفية.
2. [Decision Register](docs/Decision-Register.md): 10 مجموعات قرارات تجارية مع البدائل والتوصيات والأثر، وبنود الهندسة/تصميم المنتج المؤجلة.
3. [Acceptance Criteria](docs/Acceptance-Criteria.md): 54 معيار قبول، مع بيان ما هو مؤكد وما ينتظر القرار.
4. [Traceability Matrix](docs/Traceability-Matrix.md): الربط من مصادر العميل إلى المتطلبات والقواعد والمعايير، ونتيجة كل استفسار.
5. [Approval Checklist](docs/Approval-Checklist.md): سجل المراجعة والاعتماد، وحالته الحالية غير معتمد.

## المصادر والأرشيف

- [Original Brief](docs/sources/Original-Business-Brief.md): إعادة تنظيم متطلبات الرسالة الأصلية، وليست نسخة حرفية من المحادثة.
- [Client answers](docs/sources/Client-Answers-Q01-Q22.txt): النص المرفق كما قدمه المستخدم دون تعديل.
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

تتوفر حزمة ZIP في GitHub Release الموسوم `ba-v0.2-draft` عند اكتمال النشر. يمكن أيضًا تنزيل ملفات المستودع من **Code → Download ZIP**. أي ZIP صادر يمثل الوثائق فقط، مع استمرار حالة «مسودة غير معتمدة». لا حاجة لبيئة تشغيل لمراجعة Markdown.

## بوابة المرحلة التالية

الخطوة التالية هي مراجعة القرارات التجارية ومعايير القبول، وتسجيل موافقة Business Owner على إصدار محدد. لا تعني توصية فنية أو رفع هذا المستودع السماح بتصميم أو تنفيذ النظام.
