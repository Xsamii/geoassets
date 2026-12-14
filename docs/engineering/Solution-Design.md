# GeoAssets — Solution Design v0.2.1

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
| DB | SQL Server Spatial | بديل جيد إذا هو معيار الشركة وخبرتها؛ تراجع الرخصة وأدوات النشر والدوال المكانية؛ لا اختيار تلقائي بسبب .NET |
| DB | SQLite / مستندات | ممتاز لاستخدامات أخرى؛ ليس الخيار المفضل لضمانات متعددة الكتّاب، روابط التصنيفات والفحص المكاني المركزي بهذه الدراسة |
| Maps | Leaflet 1.9.4 — موصى به | نقاط وpopups وtile layers؛ حجم وتعقيد مناسب، مع clustering/Canvas بعد قياس وتحقق التداخل. المكتبة ليست basemap أو ترخيص بيانات |
| Maps | MapLibre GL JS | WebGL/vector tiles وclustering على طبقة واحدة؛ بديل إذا احتجنا أنماطًا/أعدادًا كثيفة أو استضافة vector جاهزة؛ يلزم فحص خط عربي وأجهزة ضعيفة |
| GIS platform | Esri ArcGIS Enterprise | منصة خدمات GIS أوسع من امتداد DB؛ تستطيع reference registered data دون نسخها. تدرس قيمتها عند الحاجة إلى خدمات نشر/تحليل/تكامل مؤسسي، مع الرخص والتشغيل؛ لا نفترض تكرار البيانات كعيب ملازم |
| Basemap service | Google Maps أو خدمة مرخصة أخرى | اختيار مصدر عرض وتغطية وشروط/حصص منفصل عن محرك PostGIS؛ لا مفتاح مدفوع أو تسجيل billing دون موافقة |

## 2. سجل القرارات الهندسية المقترحة

| المعرف | الاقتراح | البديل/سبب إعادة النظر | الحالة |
|---|---|---|---|
| ED-01 | .NET/ASP.NET/EF Core 10، Npgsql 10 متوافق، Node 24 LTS لأدوات البناء فقط | .NET 11 مستقر حاليًا، لكن 10 LTS أكثر نضجًا؛ كليهما ينتهي دعمه وفق السياسة الحالية في 14/11/2028. لا نعامل 11 كـpreview رغم مهارة مارس القديمة | Proposed |
| ED-02 | React + TypeScript/Vite للفرونت، وASP.NET Core Web API للباك؛ builds وحدود كود منفصلة ونشر same-origin أولًا | يحل محل توصية Razor Pages وفق SRC-06؛ لا SSR/Node runtime في التشغيل مطلوب، وخبرة backend/تفرغ الفريق تحتاج تحققًا | React direction confirmed in SRC-06; full engineering approval pending |
| ED-03 | Leaflet 1.9.4 المستقر وPostGIS؛ boundary منفصل معتمد؛ basemap من خدمة الجهة المرخصة أولًا | Leaflet 2 prerelease لا نختاره الآن؛ GEOSA جهة مرشحة للتحقق من المصدر لا ملفًا مرخصًا حصلنا عليه؛ المصدر والترخيص ما زالا مفتوحين | Required decision |
| ED-04 | صورة واحدة في جدول bytea منفصل مع الأصل في نفس PostgreSQL transaction | private object/file storage يقلل تضخم النسخ لكنه يحتاج اتساق DB/blob وcleanup. راجع تحليل السعة قبل اعتماد DB storage | Proposed; capacity decision |
| ED-05 | bigint version وETag + معاملات + مفاتيح idempotency + FK/unique | لا auto-merge أو distributed locks أو event sourcing؛ التفاصيل في Data Model وOpenAPI | Proposed |
| ED-06 | Identity password hashing وcookie+server ticket store؛ تحقق حساب حي لكل طلب محمي | JWT ذات صلاحيات قديمة لا يحقق FR-06 دون lookup؛ لا SSO/MFA/email/reset self-service مضافة | Proposed security policy |
| ED-07 | PostgreSQL 18 محدث، PostGIS 3.6.x متوافق في package الاستضافة، GiST وpg_trgm؛ توحيد بيانات الأصل والموقع وتنفيذ المطلوب داخل DB وفق توضيح SRC-07 | لا GIS Server إضافي مطلوب للنطاق الحالي، ولا مقارنة تدعي أن ArcGIS يفرض نسخ البيانات؛ مصدر البلاطات والترخيص ومسؤولية DB وقابلية نقل SQL تبقى مطلوبة. توافق package ما زال يحتاج تحققًا | Proposed; rationale clarified, full G3 approval pending |
| ED-08 | تشغيل أولي app واحد + DB خاصة + HTTPS reverse proxy + نسخ خارج الجهاز | اختيار VM/managed DB/Windows IIS/Linux وفق الشركة؛ لا نشر أو شراء الآن | Proposed |
| ED-09 | baseline أداء معلن وقياس end-to-end يتضمن الخريطة؛ لا إسقاط slow samples | يعتمد QA/BO الظروف المقترحة أدناه قبل قياس قبول فعلي | Proposed measurement contract |
| ED-10 | نسخ يومي مع اقتراح RPO24h/RTO4h وتجربة استعادة، سجلات30يوم | لا SLA أو RPO/RTO معتمدين في BA؛ قد تغيرها الجهة وتكاليفها | Proposed operational targets |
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

API filtered match set واحد للقائمة والخريطة، ولا يحول pan/zoom إلى فلتر أعمال غير مطلوب. القائمة paginated، والخريطة تطلب كل المطابقين على دفعات ضمن snapshot واحد؛ لا cap صامت أو عرض أول صفحة وكأنها جميع الأصول. endpoint snapshot يثبّت tuples اللازمة للعرض لمهلة قصيرة في DB؛ المتصفح يحمل كل الدفعات، ويظهر اكتمال/فشل جزئي وعدد loaded/total. التفاصيل تؤخذ من السجل الحي؛ الحذف/التعديل بعد snapshot لا يُدّعى أنه عرض realtime. تغيير filters ينشئ snapshot جديدًا، والمؤشرات endpoint مستقل عام.

خيار التنفيذ الأول: Canvas circle markers مع clustering متوافق/اختيار cluster وأعضاء قابلين للوصول، وdrawer نتائج كامل بما في ذلك أصول الموضع نفسه. لا 50,000 DOM button أو صورة في payload الخريطة. مكتبة clustering الدقيقة وتوافق RTL/keyboard تُراجع وتثبت قبل استخدامها؛ إذا لم تحقق معيار <=2s/إتاحة تنقل لكل أصل، يراجع MapLibre أو server clustering **دون إسقاط معيار**. dataset snapshot حد50,000 ليس حد أعمال؛ مسار chunk مستمر لا يمنع أصل50001. النتيجة الكاملة تُقاس بالحجمين؛ الادعاء بكفاءة هذا المسار يبقى NOT RUN.

لا نعتمد OSM public tiles كخدمة SLA مجانية أو نحمّل bulk/offline. مرجع سياستها [OSMF](https://operations.osmfoundation.org/policies/tiles/) يقتضي احترام attribution/cache ويقيد الاستخدام؛ مزود الجهة أول مرشح. [GEOSA platform](https://www.geosa.gov.sa/en/Pages/nationalgeospatialplatform.aspx) مرجع لتحديد البيانات والترخيص مع الجهة، وليس موافقة استعمال آلية. ED-03 يبقى مفتوحًا حتى dataset/version/license/checksum/coverage/islands/validity/authority sign-off، ولا bbox مستطيل يحل محل حدود السعودية. لا استخدام لخريطة العرض للتحقق من صلاحية النقطة.

## 7. التشغيل والنمو والتكلفة

بيئة قياس مقترحة، **ليست شراءً أو sizing مضمونًا**: app 2vCPU/4GiB، DB منفصلة 2–4vCPU/8GiB وSSD، TLS، region يوافق عليها مسؤول بيانات الجهة. staging صغيرة مماثلة ونظام backup خارج VM. Windows/IIS أو Linux/reverse proxy كلاهما ممكن؛ القرار حسب تشغيل الشركة. single app instance أولًا؛ إضافة instances لاحقًا تحتاج shared Data Protection وتخزين sessions/idempotency في DB موجودين، ثم قياس. لا اعتماد محلي على ذاكرة العملية لبيانات لا يجوز فقدها.

سعة الصور: 10,000×5,000,000 =50GB raw إذا كل أصل له صورة بالحجم الأقصى؛ 50,000=250GB، قبل WAL/indexes/backups. 20% صور ومتوسط1MB مثال **حسابي افتراضي** ينتج2GB/10GB؛ لا يعد استخدامًا فعليًا. DB storage يسهل الاتساق والنسخ على حساب الحجم؛ إن كانت السعة/backup غير مناسبة يعتمد بديل object storage مع staging/commit/cleanup في مواصفة محدثة قبل تنفيذه، لا تبديل صامت.

تكلفة شهرية لا يمكن تسعيرها الآن دون host/region/egress/backup/tiles/operations/rates. النموذج: compute + DB/storage + backup retention + tile requests + outbound + labor. خدمات OSS لا تعني تشغيلًا صفري التكلفة. لا سعر Cloud مختلق ولا موافقة خدمة مدفوعة. يعاد التقدير بعد اختيار المزود وحمل الخريطة/الصور؛ لا claim ROI للـAI.

نسخ مقترح daily + WAL/PITR إذا تسمح الخدمة، تشفير ونفاذ مقيد، احتفاظ backup30يوم وسجلات تقنية30يوم؛ صور الأصول المحذوفة90يوم ثم purge مع بقاء tombstone للأصل ورقمه ورابط التصنيف. هذه **سياسة retention مقترحة تحتاج اعتماد ED-10**؛ لا تغير عدم الاستعادة من واجهة المنتج. deploy artifact موقّع/محدد SHA ومهاجرات reviewed، backup قبل schema change، forward-compatible rollout أو rollback app، ولا down migration مدمرة تلقائيًا. restore في بيئة معزولة وقياس actual restore؛ لا RPO/RTO PASS من وجود ملف backup.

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

**حالة الواجهة والكتابة:** React Router يملك التنقل والسياق المرئي، وTanStack Query يملك responses/loading/error/cache؛ filters المطبقة مصدر واحد للقائمة والخريطة، والمؤشرات global query منفصلة. لا تكرار لنفس server state في مخازن عامة متعددة. mutations بلا automatic retry أو optimistic success؛ تبقى نتيجة unknown حتى التحقق أو replay بنفس Idempotency-Key، و412 يحتفظ بالتعديلات داخل الجلسة ويعرض الأحدث دون auto-merge. query refetch لا يستبدل form draft مفتوحًا، وعمليات append/map chunks تستخدم snapshot واحدًا ولا تخلط نتائج فلتر قديم بالجديد؛ cancel/ignore stale responses حسب query identity. لا persisted query/draft cache أو offline queue جديدة.

**الخريطة:** مكوّن React يعزل Leaflet وlifecycle وتنظيف listeners/layers عند unmount، ولا يعيد بناء كل العلامات مع كل keystroke أو ينقل pointer movement كاملًا إلى state عام. تظل شروط اكتشاف الأصول المتراكبة واكتمال مجموعة النتائج والإتاحة والأداء إلزامية وتحتاج اختبار التطبيق الحقيقي. التصميم الحالي لم يرحّل إلى React؛ إعادة استخدام tokens والقواعد البصرية مقترحة دون ادعاء component library منفذة.

**الاختبارات والتقدير:** فصل checks/build/lint/typecheck للواجهة والباك، وReact component tests لحالات loading/error/form/conflict، ثم contract tests وintegration الحقيقية وPlaywright على التطبيق الكامل؛ لا mocks تثبت صلاحيات DB أو أمتار. أضف deep-link refresh وAPI fallback، stale request cancellation، cache clearing، CSRF وsame-origin cookie، cleanup خريطة React/Leaflet ضمن subcases للـTC الموجودة دون مضاعفة Stories/Tasks. السيناريو السابق Fullstack يفترض شخصًا يستطيع React وC#؛ خبرة React وحدها لا تثبت هذا الافتراض أو تخفض مدة الخطة تلقائيًا.

المصادر المقروءة14/12/2026: [React SPA trade-offs](https://react.dev/learn/build-a-react-app-from-scratch)، [Vite](https://vite.dev/guide/)، [React Router](https://reactrouter.com/start/declarative/installation)، [TanStack Query mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations). لا ننسخ أوامر scaffold الواردة فيها أثناء مرحلة الدراسة.
