# GeoAssets — Solution Design v0.3

**Proposed / In Review.** تفويض [SRC-05](../sources/Client-Engineering-Authorization.md) يسمح بالدراسة بالتوازي مع التصميم؛ اعتماد #100 إلزامي قبل التنفيذ. مرجع الأعمال [BA v0.3](../../GeoAssets-Business-Analysis-v0.3.md)، [DR](../Decision-Register.md)، [AC](../Acceptance-Criteria.md). اختبارات التطبيق لم تنفذ.

## 1. الحجم والبدائل

النطاق لجهة واحدة، 50 حسابًا/10,000 أصل، والنمو 250/50,000. ليس 50 أو 250 متزامنًا، ولا مستخدمين خارجيين أو tenants أو عدد عملاء معتمدًا. الصور حتى 5,000,000 بايت قد تكون أثقل من عدد صفوف الأصول. لا دليل من هذه الأعداد وحدها يفرض microservices أو SPA أو Kubernetes أو Redis أو محرك بحث مستقلًا. إعادة تقييم الأداء والموارد تتم بالقياس، لا بضمان مسبق.

| المجال | البديل | الملاءمة/الكلفة النسبية والسبب |
|---|---|---|
| Backend | ASP.NET Core 10 Web API — موصى به | Identity/EF/DI وسياسات وصول ومعاملات وJSON API؛ واجهة React تستهلك العقد دون منطق عرض Razor في الباك. يلزم فريق قادر على C#؛ لم تؤكد خبرته بعد |
| Backend | NestJS على Node LTS | بديل قوي إذا الفريق TypeScript؛ توحيد لغة العميل والخادم، مع تصميم مماثل للجلسات/المعاملات. خبرة الفريق قد تجعل كلفته أقل من .NET؛ ليس أقل أمانًا تلقائيًا |
| Backend | Django | مناسب إذا الفريق Python؛ إدارة جاهزة، لكن Admin الافتراضي يجب تقييده لقواعد GeoAssets ولا يستبدل واجهة عربية/خريطة مصممة |
| Frontend | Razor Pages + TypeScript — البديل السابق | مناسب للنماذج وhost واحد، لكن خبرة React المؤكدة وتفضيل فصل الكود في SRC-06 يرجحان React هنا؛ سجل v0.1 محفوظ |
| Frontend | React + TypeScript SPA + ASP.NET Core Web API — الاتجاه الحالي | خبرة الفريق في React مؤكدة؛ فصل UI/components/state عن خدمات C# وعقد API واضح؛ Vite build مستقل ونشر same-origin ممكن. Vue يبقى بديلًا غير مختار |
| Frontend | Blazor | فريق C# قد يستفيد، لكن Interactive Server يزيد اعتماد الاتصال، وWASM يزيد payload وJS interop للخرائط. لا ميزة مؤكدة هنا تعوض ذلك |
| Frontend | Next.js SSR | مفيد لتطبيق عام يحتاج SEO/SSR JavaScript؛ لا طلب SEO في نظام داخلي محمي؛ تكلفة runtime إضافي دون قيمة لازمة |
| DB | PostgreSQL + PostGIS — موصى به | بيانات الأصل وموقعه في مصدر واحد ومعاملة واحدة؛ فحص الحدود والتقارب داخل DB ويقدمه API، دون GIS Server إضافي للنطاق الحالي. مسؤولية التشغيل والنسخ والخريطة الأساسية تبقى قائمة |
| DB | Oracle Spatial | بديل مؤسسي متكامل داخل Oracle؛ المقارنة المنصفة وخبرة الفريق/الرخص والتكامل في القسم1.1 أدناه؛ لا يلزم GIS Server منفصل للاستعلامات المكانية الأساسية هنا أيضًا |
| DB | SQL Server Spatial | بديل جيد إذا هو معيار الشركة وخبرتها؛ تراجع الرخصة وأدوات النشر والدوال المكانية؛ لا اختيار تلقائي بسبب .NET |
| DB | SQLite / مستندات | ممتاز لاستخدامات أخرى؛ ليس الخيار المفضل لضمانات متعددة الكتّاب، روابط التصنيفات والفحص المكاني المركزي بهذه الدراسة |
| Maps | Leaflet 1.9.4 — موصى به | نقاط وpopups وtile layers؛ حجم وتعقيد مناسب، مع clustering/Canvas بعد قياس وتحقق التداخل. المكتبة ليست basemap أو ترخيص بيانات |
| Maps | MapLibre GL JS | WebGL/vector tiles وclustering على طبقة واحدة؛ بديل إذا احتجنا أنماطًا/أعدادًا كثيفة أو استضافة vector جاهزة؛ يلزم فحص خط عربي وأجهزة ضعيفة |
| GIS platform | Esri ArcGIS Enterprise | منصة خدمات GIS أوسع من امتداد DB؛ تستطيع reference registered data دون نسخها. تدرس قيمتها عند الحاجة إلى خدمات نشر/تحليل/تكامل مؤسسي، مع الرخص والتشغيل؛ لا نفترض تكرار البيانات كعيب ملازم |
| Basemap service | Google Maps أو خدمة مرخصة أخرى | اختيار مصدر عرض وتغطية وشروط/حصص منفصل عن محرك PostGIS؛ لا مفتاح مدفوع أو تسجيل billing دون موافقة |

### 1.1 مقارنة Oracle Spatial وPostGIS وEsri — استكمال SRC-08

| البعد | PostgreSQL/PostGIS (التوصية) | Oracle Spatial | Esri ArcGIS Enterprise |
|---|---|---|---|
| طبيعة الحل وقدرته الحالية | امتداد DB: نقاط/مضلعات، indexes، containment/proximity داخل نفس DB | قدرات مكانية مدمجة وSDO_GEOMETRY وفهارس/تحليلات؛ بيانات الأصل والموقع في DB نفسها أيضًا | منصة نشر وإدارة خدمات وطبقات GIS؛ ليست مجرد DB provider؛ تدعم مصادر Oracle/PostgreSQL ضمن matrix الإصدار |
| التوحيد والتكامل | API يملك الكتابة والauthorization؛ لا GIS server لازم للنطاق | API/Oracle ممكنان دون GIS server لهذا النطاق؛ موفّر .NET وSQL مكانية خاصة يحتاجان مراجعة | reference registered data ممكن بلا نسخ؛ hosted/copy نمط مختلف. إذا أضيفت خدمات كتابة يجب ألا تتجاوز قواعد GeoAssets وجلساته |
| المهارات | React فقط مؤكدة؛ C#/PostgreSQL/GIS غير مقاسة، يلزم walkthrough وصيانة بشرية | لا دليل خبرة Oracle/DBA/Spatial لدى الفريق؛ إذا توافرت بنية وخبرة مرخصة قد ترجح الخيار | لا دليل تراخيص/خبرة ArcGIS/تشغيل Portal/Server؛ لا نفترض غيابها أو توافرها |
| الصيانة والكلفة | engine/extension وفهارس ونسخ/ترقيات؛ لا license subscription مطلوب لهذا القرار؛ التشغيل له تكلفة | Spatial مشمول دون رسم Spatial إضافي في إصدارات/خدمات Oracle المعلنة؛ هذا لا يجعل ترخيص DB/الدعم/البنية مجانيًا. لا عرض أسعار متاح | رخص المنصة والمستخدمين/الخدمات والتشغيل حسب العرض؛ لم نجلب سعرًا أو نشتر خدمة |
| النمو المؤسسي/Products | معاملات/سياسات/عقود مستقرة ووحدات قابلة للإضافة؛ لا حاجة أساسية لإعادة بناء عند50k؛ الأداء غير مقاس | بديل مؤسسي قوي إذا مهارات/تكامل Oracle تبرر كلفة النقل؛ ليس أقل قدرة بسبب اختيارنا | قيمة واضحة عند اعتماد نشر GIS وتعاون/تحليلات/حوكمة طبقات وتكامل Esri؛ هذه ليست متطلبات الحصر الحالية |
| الملاءمة الآن | أبسط مكونات تحقق المطلوب المقترح دون اشتراك أو منصة إضافية | لا حاجة حالية تُرجح إدخاله بلا خبرة/بيئة مؤكدة؛ ليس مستبعدًا لضعف فني | نطاق أوسع وكلفة تشغيل إضافية لا تبررها متطلبات النقاط والبحث الحالية؛ يمكن إضافة تكامل لاحقًا |

**القرار المقترح مكتمل للمراجعة:** إبقاء PostgreSQL/PostGIS، لا تنفيذ POC متعدد المزودين ولا اختيار وفق عدد المستخدمين وحده. مناقشة الشخص المسؤول عن الصيانة تختبر فهمه للجلسات والمعاملات والنسخ؛ نقص مهارة قد يغير plan/اختيارًا قبل G3، ولا نختلق نتيجة مقابلة. React خبرة مثبتة؛ باقي الكفاءات افتراض خطة مع مسار مراجعة/تدريب، لا شرط شراء أو سؤال يمنع تقديم الدراسة.

PostGIS geography/ST_Covers/ST_DWithin/GiST وpg_trgm ومقارنة ordinal ومهاجرات EF/Identity وSQL locks كلها نقاط نقل فعلية. عند تبديل provider لاحقًا: حصر SQL/extensions والقيود؛ اختيار أنواع/SRID/وحدات ومقارنة حدود بلا سماحية و10m؛ إعادة بناء substring normalization/index plan بديل لـpg_trgm؛ نقل bytes/IDs/UTC/versions/operations؛ اختبارات تكافؤ real DB للأقفال/last-admin/idempotency/FK/search/spatial/performance؛ cutover/rollback ومراجعة license. نعزل خدمات geography/search/storage خلف حدود use cases، دون وعد تبديل plug-and-play أو طبقة generic repository زائدة.

المصادر المقروءة14/12/2026: [Oracle Spatial inclusion](https://www.oracle.com/database/spatial-database/)، [Oracle integrated types/functions](https://docs.oracle.com/en/database/oracle/oracle-database/26/spatl/spatial-concepts.html)، [Esri supported DB/types](https://doc.esri.com/en/arcgis-enterprise/latest/plan/dbms-support.html)، [Esri reference/copy](https://doc.esri.com/en/arcgis-pro/latest/help/sharing/overview/understanding-reference-registered-data-and-copy-all-data.html). المقارنة مكتبية موثقة وليست benchmark أداء/رخصة شركة أو إثبات خبرات.

## 2. سجل القرارات الهندسية المقترحة

| المعرف | الاقتراح | البديل/سبب إعادة النظر | الحالة |
|---|---|---|---|
| ED-01 | .NET/ASP.NET/EF Core 10، Npgsql 10 متوافق، Node 24 LTS لأدوات البناء فقط | .NET 11 مستقر حاليًا، لكن 10 LTS أكثر نضجًا؛ كليهما ينتهي دعمه وفق السياسة الحالية في 14/11/2028. لا نعامل 11 كـpreview رغم مهارة مارس القديمة | Proposed |
| ED-02 | React + TypeScript/Vite للفرونت، وASP.NET Core Web API للباك؛ builds وحدود كود منفصلة ونشر same-origin أولًا | يحل محل توصية Razor Pages وفق SRC-06؛ لا SSR/Node runtime في التشغيل مطلوب، وخبرة backend/تفرغ الفريق تحتاج تحققًا | React direction confirmed in SRC-06; full engineering approval pending |
| ED-03 | Leaflet1.9.4 + OSM standard raster للتسليم القابل للتشغيل؛ مصدر حدود SAU ADM0 مثبت بعد فحصه كما في Geography-and-Storage | لا خدمة مدفوعة أو ملف رسمي مفترض؛ حدود المرجع بلا buffer. OSM best-effort بلا SLA؛ provider قابل للتبديل | Selected proposal for G3 |
| ED-04 | PostgreSQL bytea provider واحد خلف IAssetPhotoStore؛ إبقاء atomic commit | مقارنة DB/protected files/object وحساب السعة وخطة النقل في Geography-and-Storage؛ لا اشتراك أو عدة providers | Selected proposal for G3 |
| ED-05 | bigint version وETag + معاملات + مفاتيح idempotency + FK/unique | لا auto-merge أو distributed locks أو event sourcing؛ التفاصيل في Data Model وOpenAPI | Proposed |
| ED-06 | Identity password hashing وcookie+server ticket store؛ تحقق حساب حي لكل طلب محمي | JWT ذات صلاحيات قديمة لا يحقق FR-06 دون lookup؛ لا SSO/MFA/email/reset self-service مضافة | Proposed security policy |
| ED-07 | PostgreSQL 18 محدث، PostGIS 3.6.x متوافق في package الاستضافة، GiST وpg_trgm؛ توحيد بيانات الأصل والموقع وتنفيذ المطلوب داخل DB وفق توضيح SRC-07 | لا GIS Server إضافي مطلوب للنطاق الحالي، ولا مقارنة تدعي أن ArcGIS يفرض نسخ البيانات؛ مصدر البلاطات والترخيص ومسؤولية DB وقابلية نقل SQL تبقى مطلوبة. توافق package ما زال يحتاج تحققًا | Proposed; rationale clarified, full G3 approval pending |
| ED-08 | تسليم runnable package وتعليمات تشغيل/تهيئة وHTTPS؛ app واحد وDB خاصة | لا شراء أو توفير Production؛ Docker Compose محلي عند التنفيذ خيار قابل للتكرار، وليس Kubernetes/خدمة مدفوعة | Selected delivery recommendation |
| ED-09 | baseline أداء معلن وقياس end-to-end يتضمن الخريطة؛ لا إسقاط slow samples | يعتمد QA/BO الظروف المقترحة أدناه قبل قياس قبول فعلي | Proposed measurement contract |
| ED-10 | تعليمات backup/restore/security keys واحتفاظ موضح؛ لا purge صور تلقائيًا في التسليم | daily/30d وRPO24h/RTO4h وpurge90d توصيات تشغيل مستقبلي فقط، لا release AC جديدة | Advisory future operations; current delivery documented |
| ED-11 | حساب أول مدير بعملية provisioning لمرة واحدة، تعطيلها بعد النجاح؛ استعادة وصول مضبوطة | لا كلمة seed في repo، ولا endpoint recovery عام أو استرجاع بريد/SMS | Proposed; BO/ops approval |
| ED-12 | حزمة واحدة قابلة للتوسع بوحدات مستقبلية دون جداول صيانة/مخزون الآن | إضافة وحدة وعلاقات AssetId لاحقًا بعد BA مستقل، لا polymorphic tables أو event bus استعدادًا نظريًا | Proposed |

إصدارات patch وpackages الدقيقة تقفل في Engineering approval manifest/lockfiles عند التنفيذ المصرح، بعد فحص التوافق والتراخيص والثغرات. لا package.json أو solution أو migrations منشأة الآن. مواصفة مقترحة ليست build متحققًا.

## 3. المعمارية وحدود المسؤولية

```mermaid
flowchart LR
  Browser[Browser: React + TypeScript + Leaflet] -->|JSON over HTTPS same-origin| Web[ASP.NET Core Web API: modular backend]
  Static[React production static build] -->|served by host or reverse proxy| Browser
  Browser -->|Tiles only; no asset records| Tiles[Approved basemap service]
  Web --> Auth[Access: Identity + live session checks]
  Web --> Assets[Assets / categories / query / geography]
  Web --> Ops[Operation outcomes / technical logs]
  Auth --> DB[(PostgreSQL + PostGIS)]
  Assets --> DB
  Ops --> DB
  DB --> Backup[Encrypted backups + restore exercise]
```

وحدات Access / AssetRegister / Geography / Queries / Operations داخل عملية واحدة، services واضحة وDbContext واحد ابتدائيًا. أفعال JSON للكتابة تطبق السياسات في endpoint/service؛ client route guards وإخفاء الأزرار في React لإدارة تجربة الاستخدام فقط، وليسا ضمان صلاحية. لا generic repository فوق EF بلا داعٍ؛ المجال والقواعد في خدمات use-case ذات اختبارات. endpoints لا يقبلون ORM entities مباشرة؛ DTO allowlists تمنع تعديل رقم الأصل وتاريخ التسجيل وحقول الدور غير المصرح بها.

SQL وboundary data وpolicy كلها على الخادم. خرائط الطرف الثالث تتلقى طلبات البلاطات/الـIP/النطاق المرئي بحسب المزود؛ لا ترسل أسماء الأصول أو صورها أو ملاحظاتها أو credentials؛ يراجع استخدام المواقع/الـIP وشروط الجهة ضمن اختيار المزود. لا remote geocoding مطلوب. الـtenant غير موجود في النموذج؛ أي بيع لجهات مستقلة تغيير نطاق وأمن وتسعير منفصل.

### 3.1 مبرر PostGIS وحدود عدم الحاجة إلى GIS Server — SRC-07

**التوصية للنطاق الحالي:** PostGIS يتيح توحيد بيانات الأعمال والبيانات الجغرافية في مصدر واحد، وتنفيذ العمليات المكانية المطلوبة داخل قاعدة البيانات، مما يقلل الحاجة إلى مكوّن GIS Server إضافي وآليات مزامنة بيانات منفصلة في GeoAssets.

المقصود عمليًا: جدول ASSET يملك بيانات الأصل وعمود الموقع، وتعمل FK/النسخة والمعاملة على نفس السجل. ينفذ الخادم فحص الحدود والتقارب عبر PostGIS، ويرسل API النتائج المصرح بها إلى React/Leaflet. لا نحتاج نسخة مستقلة للأصول في مخزن GIS آخر أو خدمة GIS Server بين API وDB لتنفيذ هذه الوظائف المحددة. امتداد PostGIS يضيف أنواعًا واستعلامات مكانية إلى PostgreSQL. [مرجع OSGeo](https://www.osgeo.org/projects/postgis/)

| النقطة | المعنى الدقيق في الدراسة |
|---|---|
| تقليل مكونات GIS التشغيلية | لا نشر لخادم GIS خدمات إضافي ضمن المعمارية المقترحة للحصر بالنقاط وفحص الحدود والقرب. هذا لا يلغي API أو DB، ولا يشترط جمع التطبيق وDB في جهاز واحد؛ التوزيع يقرر وفق الأمن والأداء والتشغيل |
| مصدر موحد للأصل وموقعه | لا نسخة أعمال جغرافية مستقلة تحتاج مزامنة مع سجل الأصول؛ التعديل يطبق في معاملة DB واحدة. لا نعني انعدام كل نسخ البيانات |
| النسخ والمشتقات | backup/replica/cache والفهارس وحقول البحث المشتقة، وQuery Snapshots المقترحة سابقًا، تظل استهلاكًا ونسخًا تقنية لها مبررات وسياسات. عبارة «لا تكرار» لا تعتمدها تلقائيًا أو تحسم مراجعتها |
| حدود المقارنة مع Esri | ArcGIS Enterprise يستطيع تقديم طبقات تشير إلى مصدر البيانات المسجل دون نسخه؛ النشر بنمط copy/hosted مختلف. تكلفة التكرار تعتمد نمط النشر والمعمارية، وليست عيبًا حتميًا في ArcGIS |
| مصدر خريطة الأساس | PostGIS ليس بمفرده خدمة خريطة أساسية جاهزة أو عقد بلاطات/ترخيص بيانات. اختيار المصدر والتغطية والتسمية العربية وشروط الاستخدام ما زال في ED-03؛ لا نحتاج شراء خدمة تلقائيًا |
| نمو احتياجات GIS | إذا ظهرت حاجة فعلية إلى نشر خدمات GIS قياسية أو إدارة طبقات وتكاملات/تحليلات مؤسسية إضافية، نقيّم GIS Server/ArcGIS/أداة أخرى مقابل الحاجة. لا نعد أن PostGIS وحده بديل كامل لكل منصة GIS مستقبلية |

**المقارنة العادلة:** PostGIS امتداد قاعدة بيانات مكانية، وArcGIS Enterprise منصة خدمات أوسع؛ نقارن طبقة تخزين/استعلام البيانات منفصلة عن طبقة نشر الخدمات ومصدر البلاطات. في نمط reference registered data تبقى البيانات في مصدرها وتنعكس التعديلات عليه، وفق [توثيق Esri](https://doc.esri.com/en/arcgis-pro/latest/help/sharing/overview/understanding-reference-registered-data-and-copy-all-data.html). لذلك يرجح اختيارنا الحالي **بساطة المكونات وملاءمتها للنطاق**، دون افتراض نسخ بيانات إلزامي لدى البديل أو ادعاء توفير مالي/أداء لم نقسه.

**حد قابلية النقل:** المصدر الموحد لا يجعل تبديل DB Provider شفافًا؛ geography وST_DWithin/ST_Covers وGiST وpg_trgm وأوامر البحث/الهجرة تحتاج بدائل ومقارنة دقة وسلوك وفهارس وأداء في المزود الجديد. نعزل استعلامات الجغرافيا والبحث داخل خدمات البيانات القائمة، ونبقي DTO/API وقواعد الأعمال مستقلة عن أسماء دوال المزود. لا ننفذ أكثر من provider أو نفترض أن EF يحول كل SQL تلقائيًا. أي نقل لاحق يحتاج migration وتحقق الحدود و10m وتطبيع البحث والتزامن والأداء على DB الحقيقية قبل قبول التكافؤ.

التوضيح موثق في [SRC-07](../sources/Client-PostGIS-Rationale.md). هذا سبب هندسي مقترح ومقيد بالنطاق، وليس اختبار أداء أو اعتمادًا لـG3 أو تعديلًا للبيزنس.

## 4. الأمان والجلسات (FR-01–08؛ AC-01–09،57)

- Identity لإدارة المستخدم/hash فقط، دون تسجيل ذاتي/صفحات email/default account management التي توسع النطاق. normalized username ASCII uppercase فريد حتى مع الموقوف. كلمتا مرور مختلفتا الأحرف تبقيان مختلفتين.
- cookie `__Host-GeoAssets`: Secure، HttpOnly، Path=/، SameSite=Lax، بلا Domain، مع تدوير ticket عند الدخول. ticket محمي بمفاتيح Data Protection محفوظة خارج صورة النشر؛ نسخة مشفرة ومقيدة منها ضمن الاستعادة. server ticket store يخزن hash معرف عشوائي فقط وuserId/securityVersion/issued/idle/absolute/revoked timestamps.
- **كل طلب محمي، بما فيه الصورة والـoperation lookup، يقرأ session والحساب الحالي من DB** بلا cache طويل للدور/النشاط. لا نعتمد فاصل SecurityStamp الافتراضي. تغيير الدور يسري من الطلب التالي باستخدام الدور الحالي؛ إيقاف الحساب يرفض الطلب. إعادة تعيين كلمة المرور تلغي جلسات المستهدف، لا تغير كلمة account الذاتية من endpoint المدير.
- الكتابة تعيد التحقق داخل المعاملة تحت قفل الحساب قبل commit. تغيير الدور/النشاط يأخذ القفل نفسه؛ إذا تم التغيير قبل حصول الكاتب على القفل يرفض، وإلا ترتب العملية قبله. لا نقبل تفويضًا قديمًا من بداية جلسة، ولا ندعي إلغاء طلب تم اعتماده قبل تغيير الصلاحية بأثر رجعي.
- CSRF token لكل فعل غير آمن، بما فيه login/logout وJSON، مع Origin checks وContent-Type وSameSite؛ لا mutations على GET. 401/403 JSON، لا HTML redirect لعميل API. TLS/HSTS وCSP allowlist لمصدر البلاطات المعتمد فقط، parameterized SQL، encoding للعناوين والملاحظات، ولا raw HTML في popup.
- سياسة **مقترحة للاعتماد**: طول كلمة المرور15–128 Unicode scalar، السماح باللصق والـspaces دون trim/uppercase، لا composition rules مصطنعة، رفض كلمات شائعة محليًا دون إرسال كلمة المرور لطرف خارجي؛ password hasher مُدار ومراجع. خمول30دقيقة وحد مطلق8ساعات، 5 محاولات فاشلة ثم lockout15دقيقة، rate limits حسب حساب/IP. هذه قيم تصميم أمني، لا DR معتمد؛ إذا غيرت تُحدّث ED-06 والعقد والاختبارات.
- provisioning تفاعلي من بيئة تشغيل مخولة باستخدام secure prompt، مرة واحدة عند عدم وجود مستخدمين وبقفل DB؛ لا seed password أو حساب افتراضي. بوابة أول مدير لا تظل endpoint عامًّا. استعادة آخر مدير: تحقق هوية/طلب معتمد خارج التطبيق وسجل أمني، ثم أداة تشغيل مخولة لإعادة تعيين كلمته وإلغاء جلساته، دون إيقافه/تغيير دوره أو إضافة رحلة استرجاع عامة. تسليم الكلمات عبر قناة الشركة الآمنة/مدير كلمات مرور؛ لا console log أو GitHub/email تلقائي في التطبيق.
- حساب DB للتطبيق أقل صلاحية، والـmigration role منفصل؛ secrets عبر مخزن الجهة/secret manager لا repo. فشل DB يمنع الوصول ولا يحوّل session لحالة admin محلية. سجلات تقنية تسجل actor/id/code/time/correlation بدون كلمات أو cookies أو صور أو notes؛ ليس Business Audit History.

## 5. سلامة البيانات والعمليات

انظر [Data Model](Data-Model.md) و[عقود API](openapi.json): unique constraints للأرقام والـUsername والتصنيفات، FK للتصنيف يشمل المحذوف، قفل serialized لتغيير المديرين، ETag لكل edit/delete، idempotency دائم لتسجيل العملية الناجحة. authorization يسبق replay حتى لا يستعيد المستعرض بيانات إدارية أو حساب موقوف رد عملية قديمة.

فحص التقارب preview مساعد فقط. كل create أو تغير موقع/تصنيف يعيد الفحص في المعاملة ويصدر 409 `NEARBY_CONFIRMATION_REQUIRED` إذا ظهرت أصول قريبة ولم يؤكد payload. تغيير candidateIds/versions أثناء التأكيد يبطل confirmation ويعيد التحذير دون حفظ. token مربوط بالـpayload ومجموعة النتائج والنسخ، لا سبب تجاوز مطلوب. بعد تأكيد صالح يسمح بأصل مختلف مقصود ومفتاح عملية جديد. فشل الفحص المطلوب 503، لا نتيجة خالية ولا حفظ. تغيير غير جغرافي لا يحتاج الفحص عند ثبات الموقع/التصنيف وصحة الموقع المحفوظ وفق boundary النشطة.

## 6. الخرائط والحجم الحقيقي

استجابة واحدة كاملة لكل فلتر للقائمة والخريطة؛ لا QUERY_SNAPSHOT مخزن في DB. القائمة pagination محلي لنفس items والخريطة Canvas circle markers مع قائمة أعضاء المواضع المتراكبة وإتاحة الوصول لكل أصل. تغيير الفلاتر يطبق queryId جديدًا؛ رد متأخر لا يستبدل العرض. التحميل الكامل وJSON parsing/rendering يدخلان قياس <=2s، ولا نجاح جزئي/سقف نتائج. لا50,000DOM elements أو صور في الاستجابة. إذا فشل الأداء، تقاس SQL/bytes/rendering ثم يعالج السبب؛ أي تغيير contract أكبر يخضع لمراجعة ويحافظ على اتساق المجموعة. 50,000 حجم قياس نمو وليس حدًا للأعمال. [التفصيل والمقايضة](Geography-and-Storage.md).

المصدر المقترح للبلاطات هو OSM Standard Raster للعرض التفاعلي العادي مع attribution ظاهر وcache/Referer صحيحين؛ لا bulk/offline/prefetch أو تشغيل load test على خوادمه. best-effort دون SLA، وتظل أهداف الأداء الأصلية قابلة للإخفاق وليست مضمونة باختيار المكتبة. تفاصيل الترخيص/الحدود المرجعية والتغطية المثبتة في [Geography-and-Storage](Geography-and-Storage.md). التطبيق/الخريطة الحقيقية بعد G3 فقط؛ نجاح فحص ملف حدود لا يثبت AC-29 أو سرعة الخريطة.

## 7. التشغيل والنمو والتكلفة

المخرج الحالي دراسة G3، والمخرج بعد اعتماده تطبيق قابل للتشغيل: source/lockfiles، build موثق، إعدادات مثال بلا أسرار، migration/first-admin tooling وتعليمات التشغيل والنسخ والاستعادة. app2vCPU/4GiB وDB2–4vCPU/8GiB SSD مجرد بيئة اختبار مقترحة؛ لا شراء VM أو cloud أو Production/SLA أو sizing مضمون. تشغيل single instance وDB محمية؛ backend يفشل بأمان عند تعطلها. فصل الكود لا يفرض خادمين أو repo ثانيًا.

لا تكاليف شهرية مثبتة: التكلفة المستقبلية compute+DB/storage+backup+tiles+egress+operations حسب مزود واستخدام مقاس. لا تستنتج وفورات مالية من كون التراخيص مفتوحة. تحليل الصور [هنا](Geography-and-Storage.md): أقصى payload حسابي50GB عند10k و250GB عند50k، قبل النسخ/WAL؛ ليس حجمًا فعليًا مقاسًا.

**الحالي الضروري:** secure cookie/live permissions/CSRF/managed hashing/technical logs؛ حفظ مفاتيح Data Protection وسر الاتصال خارج repo؛ تعليمات تهيئة أول مدير وتعافي وصوله؛ شرح backup/restore/retention وآثار الحذف وفق AC-53/57. الجلسة30m idle/8h absolute وlockout5/15m إعدادات أمان هندسية مقترحة قابلة للضبط ضمن G3 وليست FR جديدة. لا purge آلي لصور محذوفة في هذه النسخة، ولا Business History/restore UI. تنظيف sessions منتهية فقط، ومفاتيح إنشاء ناجحة لا تمحى بما يخرق منع التكرار.

**تشغيل مستقبلي استشاري:** جدولة نسخ يومية/احتفاظ30يوم، logs30d، RPO24h/RTO4h، purge صور90d، PITR/HA/monitoring والتزام Production؛ تحتاج سياسة تشغيل وصلاحيات وميزانية الجهة قبل تفعيلها. توصية restore rehearsal داخل البيئة المعزولة مفيدة، لكنها ليست معيار أداء/Recovery SLA جديدًا ولا تحويل AC-53 من مراجعة توصيات إلى تشغيل حكومي. عند تنفيذ تجربة نسخ فعلية يسجل دليلها؛ لا PASS من runbook. يراجع artifact/migrations والرجوع غير المدمر قبل تسليم أي تطبيق.

## 8. مصادر التحقق (13/12/2026)

هذه مصادر توصيف قدرات وسياسات، لا إثبات تنفيذ GeoAssets أو قبول قانوني/تشغيلي:

- [Microsoft .NET support](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core): 10 LTS/11 STS مستقران؛ لا نعتمد وصف المهارة القديم لـ11 preview.
- [React SPA guidance](https://react.dev/learn/build-a-react-app-from-scratch)، [Vite](https://vite.dev/guide/)، [cookie validation](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/cookie?view=aspnetcore-10.0)، [CSRF](https://learn.microsoft.com/en-us/aspnet/core/security/anti-request-forgery?view=aspnetcore-10.0).
- [PostgreSQL support](https://www.postgresql.org/support/versioning/)، [PostGIS install prerequisites](https://postgis.net/2025/09/PostGIS-3.6.0/)، [Npgsql 10](https://www.npgsql.org/efcore/release-notes/10.0.html)، [spatial mappings](https://www.npgsql.org/efcore/mapping/nts.html).
- [ST_DWithin geography/metres](https://postgis.net/docs/ST_DWithin.html)، [ST_Covers including boundary](https://postgis.net/docs/ST_Covers.html).
- [Leaflet stable installation](https://leafletjs.com/download.html)، [MapLibre](https://maplibre.org/maplibre-gl-js/docs/)، [Google pricing model](https://developers.google.com/maps/billing-and-pricing/overview)، [OSMF tiles policy](https://operations.osmfoundation.org/policies/tiles/).
- [OWASP file upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)، [Node LTS status](https://nodejs.org/en/about/previous-releases)، [GEOSA data services](https://www.geosa.gov.sa/en/Pages/nationalgeospatialplatform.aspx).

## 9. React/frontend–backend separation — SRC-06 revision

خبرة React مؤكدة من المستخدم؛ لا نعامل خبرة C# أو عدد المطورين أو التفرغ كأنها معلومة. الاتجاه React + TypeScript مع Vite، وReact Router للتنقل وTanStack Query للـserver state، بإصدارات مستقرة متوافقة تثبت بعد الاعتماد. لا إنشاء مشروع أو install أو React build الآن. اختيار client SPA يخدم نظامًا داخليًا محميًا بلا متطلبات SEO/SSR؛ يوثق احتياج routing/data fetching الذي لا يوفره build tool وحده.

**حدود الكود المقترحة، وليست مجلدات تطبيق منشأة:** frontend/ لمكونات React والشاشات وAPI client وRTL/LTR؛ backend/ لخدمات C# والتفويض والمعاملات والجغرافيا؛ contracts/ أو نسخة OpenAPI واحدة مصدرًا مشتركًا؛ tests/ بمستويات مناسبة. لا business rules أو أسرار أو SQL داخل مكونات UI. مراجعات frontend/backend مستقلة، وأي تغيير كاسر للعقد يحتاج تحديثًا منسقًا واختبار توافق؛ فصل الكود لا يلغي التكامل.

**النشر:** يبنى React إلى ملفات static ويمكن للـASP.NET host أو reverse proxy تقديمها على نفس HTTPS origin، مع توجيه /api/v1 إلى API؛ لا runtime Node مطلوب للإنتاج لهذا الاختيار. إعادة فتح deep link يجب أن تعيد SPA shell للمسار المعروف، لكن /api/* والأخطاء 401/403/404 تظل JSON ولا تتحول إلى index.html. يمكن لاحقًا فصل pipeline/artifact/host عند وجود حاجة، دون فرض ذلك الآن أو طلب نقل إلى repo ثانٍ.

**التطوير والجلسات:** Vite HTTPS dev proxy إلى API مع إعدادات host/proxy معروفة، دون تعطيل Secure/HttpOnly أو فتح CORS لكل origins. secure cookie والجلسة الحية وCSRF من /auth/csrf ثم X-CSRF-Token تبقى كما في ED-06؛ لا JWT/localStorage token لمجرد استخدام React. كل /api mutation يتحقق على الخادم. 401 يوقف العرض المحمي ويعيد الدخول، و403 يزيل الأفعال غير المخولة؛ يمسح query cache عند الخروج/تبديل الحساب أو فقد الجلسة، ولا يثبت استمرار صلاحية بيانات cached.

**حالة الواجهة والكتابة:** React Router يملك التنقل والسياق المرئي، وTanStack Query يملك responses/loading/error/cache؛ filters المطبقة مصدر واحد للقائمة والخريطة، والمؤشرات global query منفصلة. لا تكرار لنفس server state في مخازن عامة متعددة. mutations بلا automatic retry أو optimistic success؛ تبقى نتيجة unknown حتى التحقق أو replay بنفس Idempotency-Key، و412 يحتفظ بالتعديلات داخل الجلسة ويعرض الأحدث دون auto-merge. query refetch لا يستبدل form draft مفتوحًا، والقائمة والخريطة تستبدلان مجموعة الاستجابة الكاملة معًا ولا تخلطان نتائج فلتر قديم بالجديد؛ cancel/ignore stale responses حسب query identity. لا persisted query/draft cache أو offline queue جديدة.

**الخريطة:** مكوّن React يعزل Leaflet وlifecycle وتنظيف listeners/layers عند unmount، ولا يعيد بناء كل العلامات مع كل keystroke أو ينقل pointer movement كاملًا إلى state عام. تظل شروط اكتشاف الأصول المتراكبة واكتمال مجموعة النتائج والإتاحة والأداء إلزامية وتحتاج اختبار التطبيق الحقيقي. التصميم الحالي لم يرحّل إلى React؛ إعادة استخدام tokens والقواعد البصرية مقترحة دون ادعاء component library منفذة.

**الاختبارات والتقدير:** فصل checks/build/lint/typecheck للواجهة والباك، وReact component tests لحالات loading/error/form/conflict، ثم contract tests وintegration الحقيقية وPlaywright على التطبيق الكامل؛ لا mocks تثبت صلاحيات DB أو أمتار. أضف deep-link refresh وAPI fallback، stale request cancellation، cache clearing، CSRF وsame-origin cookie، cleanup خريطة React/Leaflet ضمن subcases للـTC الموجودة دون مضاعفة Stories/Tasks. التقديرات التقليدية السابقة محفوظة تاريخيًا؛ الخطة النشطة AI-assisted بوحدات زمن منفصلة ومعايرة فعلية لاحقة في Delivery-Plan، دون افتراض فريق Fullstack/QA متفرغ.

المصادر المقروءة14/12/2026: [React SPA trade-offs](https://react.dev/learn/build-a-react-app-from-scratch)، [Vite](https://vite.dev/guide/)، [React Router](https://reactrouter.com/start/declarative/installation)، [TanStack Query mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations). لا ننسخ أوامر scaffold الواردة فيها أثناء مرحلة الدراسة.
