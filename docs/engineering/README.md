# GeoAssets — Engineering Planning & Technical Specification v0.3

**مكتمل التحديث للمراجعة النهائية G3؛ In Review، غير معتمد للتنفيذ.** يعالج [توجيه العميل SRC-08](../sources/Client-G3-Readiness-Direction.md) دون إعادة المرحلة أو تغيير BA v0.3. [قائمة معالجة جميع الملاحظات](G3-Readiness-Review.md) هي نقطة بدء مراجعة العميل.

**تحديث الجدول15/12/2026 — SRC-09:** هدف أول إصدار5أيام عمل ×8ساعات =40ساعة بعد اعتماد G3. [تفصيل الموعد وضوابطه](Delivery-Plan.md#first-release-target--src-09-15december2026). أكد المستخدم نطاق الإصدار الأول المحدود: الدخول والتصنيفات وتسجيل الأصول والخريطة والتقارب؛ بقية النطاق يستكمل لاحقًا. التقديرات والمتطلبات لم تختصر لمطابقة الموعد؛ التطبيق لا يبدأ قبل G3، والإصدار لا يعتمد على انقضاء اليوم الخامس وحده.

**توضيح16/12/2026:**40ساعة هي النافذة المطلوبة، وتوزيع8ساعات لكل يوم مبدئي؛ لا يوجد حتى الآن تقدير مستقل يجمع مجهود أجزاء R0.1 ويثبت كفايتها. [الخطة](Delivery-Plan.md#first-release-target--src-09-15december2026) توضح هذا القيد وطريقة البحث: البحث النصي داخل PostgreSQL مع normalization وLIKE وفهارس pg_trgm مؤجل، والتقارب المكاني بـST_DWithin ضمن الإصدار الأول.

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
