# GeoAssets — Engineering Planning & Technical Specification v0.3

**APPROVED — SRC-13 / 20 December 2026:** The Business Owner approved this baseline and authorized R0.1/search implementation using local Claude Code without remote control. [Approval](../sources/Client-G3-Approval-and-Claude-Implementation.md), [execution progress](../implementation/Progress.md). Older In Review/G3-pending language below is preserved review history, not a current blocker. Design visual review, application tests/UAT and release authorization remain separate. No deadline estimate or mandatory check is waived.

**مكتمل التحديث للمراجعة النهائية G3؛ In Review، غير معتمد للتنفيذ.** يعالج [توجيه العميل SRC-08](../sources/Client-G3-Readiness-Direction.md) دون إعادة المرحلة أو تغيير BA v0.3. [قائمة معالجة جميع الملاحظات](G3-Readiness-Review.md) هي نقطة بدء مراجعة العميل.

**آخر هدف — SRC-12:**16ساعة منقضية (يومان x8ساعات) بدل40، بنفس نطاق R0.1 والبحث والفحوص. التقدير الحالي لوكيلين31.75ساعة، بفجوة15.75ساعة؛ السلسلة الحرجة المركزية وحدها22.75ساعة حتى دون تنسيق إضافي أو انتظار موارد. [الخطة والتقييم](Delivery-Plan.md)، [المصدر](../sources/Client-R01-Sixteen-Hour-Target.md). الهدف الجديد غير مدعوم بالتقدير الحالي؛ لم تُخفّض ساعات العمل/الاختبارات ولم يبدأ التنفيذ. المقارنات السابقة أدناه تاريخية.

**تحديث SRC-10 /16ديسمبر2026:** البحث بالاسم ورقم الأصل أصبح ضمن R0.1. [التقدير التفصيلي والخطة](Delivery-Plan.md#detailed-r01-estimate--src-10-16december2026) يغطي15حزمة عمل مربوطة بـ26مهمة قائمة، مع [CSV لكل Task](R0.1-Task-Estimates.csv). الإجمالي51ساعة:21.75تنفيذ،15.75اختبارات،8إصلاح وإعادة اختبار،5.5مراجعة بشرية. تداخل مشروط مقدر بـ1.5ساعة يجعل الزمن المنقضي49.5ساعة؛ النطاق المتفائل/المتحفظ35–79ساعة.40ساعة ما زالت هدف المستخدم؛ التقدير المرجح لا يدعم تقليله، والتوصية7أيام عمل حتى8ساعات/يوم بعد G3، دون ادعاء سرعة أو وفر مقاس. فلاتر التصنيف/الحالة/التاريخ وبقية المؤجلات تستكمل لاحقًا.

**دراسة SRC-11 للتوازي:** مع نفس نطاق R0.1 والاختبارات والبحث، نموذج وكيلين يعطي31.75ساعة منقضية، متضمنًا4ساعات تنسيق إضافية وإجمالي أنشطة55ساعة. يبقى8.25ساعة من هدف40كهامش؛ السيناريو المتحفظ نحو49.3ساعة، فلا ضمان للموعد. [المقارنة والتقسيم](Delivery-Plan.md#parallel-agent-scenario--src-11-16december2026)، [جدول الموارد والمراحل](R0.1-Parallel-Schedule.csv). خط أساس الوكيل الواحد أدناه محفوظ، ولم يبدأ تنفيذ أو تشغيل وكلاء للتطبيق.

التوصية: **React + TypeScript/Vite ، ASP.NET Core 10 Web API ، PostgreSQL 18/PostGIS ، Leaflet1.9.4**. خبرة React مؤكدة في SRC-06 ؛ كفاءة صيانة C#/DB لم تختبر ولا نفترض فريق Fullstack/QA متفرغًا. backend واحد منظم إلى وحدات وواجهة مستقلة الكود والبناء؛ نشر أولي same-origin. 50 حسابًا/10,000 أصل لا تفرض تزامن 50 أو microservices ؛ النمو 250/50,000 يقاس لاحقًا.

| ما يراجعه العميل | المخرج |
|---|---|
| معالجة الرسالة كاملة واعتماد النسخة | [G3 Readiness Review](G3-Readiness-Review.md) |
| البدائل وقرارات ED-01–ED-12 والأمان | [Solution Design](Solution-Design.md)؛ مقارنة Oracle Spatial/PostGIS/Esri وخطة تغيير provider |
| الحدود والبلاطات والصور وتبسيط البحث | [Geography & Storage](Geography-and-Storage.md)؛ مصادر مرخصة وفحص فعلي محدود للملف |
| العلاقات والقيود والمعاملات | [Data Model](Data-Model.md)؛ دون QUERY_SNAPSHOT؛ PhotoStore abstraction بمزود DB واحد |
| API Contracts | [OpenAPI3.1 v0.3](openapi.json)؛23 عملية، استجابة كاملة واحدة للقائمة والخريطة |
| كيفية تنفيذ كل مهمة | [40 Task Specifications](Task-Specifications.md)، [المصدر المنظم](Task-Specifications.json)، [CSV/التبعيات](Task-Plan.csv)؛ نفس معرفات GitHub |
| دورة AI والتقدير والمسار الحرج | [Delivery Plan](Delivery-Plan.md)، [Estimate Model](Estimate-Model.json)؛64–167.5 ساعة AI،18–41.25 ساعة مراجعة بشرية،15–60 ساعة machine checks؛ توقعات منفصلة غير مقاسة، ليست مجموع مدة تقويمية |
| استراتيجية الاختبار | [الخطة](Delivery-Plan.md#4-test-design-and-traceability)، [57 TC مخططة](Test-Cases.csv)؛ كلها NOT RUN |
| Skills وإعادة الاستخدام | [المقارنة المحدودة](../process/evaluations/TaskSpec-Comparison-02/README.md)، [طريقة Task عامة](../process/TASK-TECHNICAL-SPEC.md)، [RoomBook/Design System](../process/evaluations/RoomBook-Transfer-01.md) |
| نتائج التحقق وحدودها | [Review Record](Review-Record.md)، [الوقت](../tracking/Time-Log.csv)، [التقييمات](../quality/Skill-Evaluations.csv) |

اختيارات ED-03/04 حسمت **كتوصيات للمراجعة**: مرجع geoBoundaries SAU ADM0 مثبت النسخة مع ODbL ، و OSM raster للعرض التفاعلي العادي دون SLA ، و bytea خلف IAssetPhotoStore. مرجع الحدود صالح هندسيًا في الفحص المحدود، لكنه ليس شهادة دقة مساحية أو تغطية رسمية كاملة. لا ملف رسمي مفترض من العميل أو اشتراك مدفوع. إعدادات الأمان وظروف القياس معروضة ضمن G3 ؛ لا اقتراح تشغيلي يتحول إلى إلزام تجاري جديد.

المطلوب بعد اعتماد G3 تسليم تطبيق قابل للتشغيل؛ لا شراء Production أو فرض RPO/RTO/retention جديدة. خطة AI والمعايرة تحل محل تقديرات الفريق التقليدية، مع حفظها في تاريخ المستودع والإصدارات. لا ادعاء وفر من الفرق بين تقديرين أو من تجربة Skills واحدة.

**الاعتماد التالي:** موافقة Business Owner صراحة على **Engineering v0.3 وملاحقه** في [#100](https://github.com/Xsamii/geoassets/issues/100). هذه الموافقة ما زالت PENDING. المراجعة البصرية [#97](https://github.com/Xsamii/geoassets/issues/97) مستمرة بالتوازي. كل مهام التطبيق Blocked وجميع57 معيار تطبيق NOT RUN؛ لا scaffold أو build أوDB أوapp tests أوdeployment نفذتها هذه الحزمة. نجاح الوثائق وفحص source dataset لا يثبت نجاح التطبيق. لا استثناء يكمل معيارًا إلزاميًا فاشلًا أو غير منفذ.
