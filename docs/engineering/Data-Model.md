# GeoAssets — Data & Transaction Specification v0.3

**Review specification only.** لا DDL أو migrations أو DB شغلت. ED-04/05/06/07 مقترحة في [Solution Design](Solution-Design.md)؛ نفس FR/BR/AC المعتمدة، ولا كيانات صيانة أو مخزون أو multi-tenancy. العقود في [OpenAPI](openapi.json).

## 1. العلاقات

**توضيح المصدر الموحد (SRC-07):** ASSET يحفظ بيانات الأصل وموقعه في نفس قاعدة PostgreSQL/PostGIS، وتطبق المعاملة عليهما دون مخزن أصول جغرافي مستقل يحتاج مزامنة. لا يعني ذلك حظر النسخ الاحتياطية أو النسخ المتماثلة أو المشتقات/cache. المقارنة وحدود GIS Server وArcGIS وتغيير DB Provider موضحة في [Solution Design](Solution-Design.md#31-مبرر-postgis-وحدود-عدم-الحاجة-إلى-gis-server--src-07). لا تغيير لحقول/قيود/علاقات هذه المواصفة أو API بهذا التوضيح.

```mermaid
erDiagram
    USER ||--o{ AUTH_SESSION : has
    USER ||--o{ OPERATION_OUTCOME : submits
    CATEGORY ||--o{ ASSET : classifies
    ASSET ||--o| ASSET_PHOTO : owns
    BOUNDARY_VERSION ||--o{ ASSET : validates
    USER {
      uuid id PK
      varchar username
      varchar normalized_username UK
      varchar full_name
      text password_hash
      enum role
      bool is_active
      bigint security_version
      bigint version
    }
    CATEGORY {
      bigint id PK
      varchar name_ar UK
      varchar name_en UK
      bigint version
    }
    ASSET {
      bigint id PK
      varchar asset_number UK
      varchar name
      bigint category_id FK
      enum condition
      geography point_wgs84
      text notes
      timestamptz registered_at
      timestamptz deleted_at
      bigint boundary_version_id FK
      bigint version
    }
    ASSET_PHOTO {
      bigint asset_id PK,FK
      bytea content
      enum media_type
      bigint byte_length
      char sha256
      timestamptz updated_at
    }
    BOUNDARY_VERSION {
      bigint id PK
      geometry multipolygon_wgs84
      text source_license_version
      char checksum
      bool active
    }
```

USER يمثل Identity user مخصص الحقول، لا نظام hash بديل مكتوب يدويًا. جداول Identity الضرورية لتخزين hash/lockout/stamps تدار بEF/Identity migrations لاحقًا. لدورين ثابتين حقل role محمي `administrator|viewer` يستخدم في policy الحالية؛ لا UI لإدارة Permissions/Roles. AUTH_SESSION وOPERATION_OUTCOME وADMIN_GUARD تفاصيل تقنية، ليست Features أعمال.

## 2. الحقول والقيود والفهارس

| الجدول | التصميم المقترح والضمان |
|---|---|
| USER | uuid PK؛ username3–30 ASCII `[A-Za-z0-9._-]`، normalized_username uppercase unique **غير جزئي** يشمل الموقوف. FullName1–100 بعد trim؛ role check، active bool؛ security_version وversion موجبـان؛ لا DELETE أو تغيير username من API |
| CATEGORY | bigint identity PK؛ name_ar/en كل منهما1–50 بعد trim؛ unique لكل لغة باستخدام deterministic ordinal `C` collation على Unicode المحفوظ دون search normalization/case fold. لا فرض لغة على المحارف. لا تعادل ة/ه أو أ/ا هنا؛ اختلاف case في اسم تصنيف لا يساوى تلقائيًا |
| ASSET | bigint identity لا يعاد استخدامه؛ asset_number=صيغة `GA-` مع sequence غير معاد، format تقني مقترح وليس شرط BA؛ unique حتى المحذوف، gaps مقبولة. RegisteredAt=timestamptz UTC generated on server وثابت، update DTO لا يتضمنه. حالات `good|maintenance|out_of_service`؛ name1–100؛ notes≤1000؛ version يزاد في كل write بما فيها الصورة والحذف |
| ASSET.category_id | NOT NULL FK ON DELETE RESTRICT؛ FK يشمل كل الأصول بما فيها المحذوفة. الحذف المنطقي لا يحذف row/رابطه؛ لا WHERE deleted_at لتقرير حذف التصنيف |
| ASSET.location | geography(Point,4326) NOT NULL، lon/lat finite ضمن[-180,180]/[-90,90]؛ axis order واضح في API. لا round قبل proximity أو validation؛ double precision يحتفظ بالدقة المتاحة دون ادعاء دقة مساحية أعلى من المصدر |
| BOUNDARY_VERSION | geometry(MultiPolygon,4326)، valid/nonempty؛ metadata dataset publisher/version/license/checksum/approval_ref؛ unique active version واحد. المصدر المحدد وإثبات فحصه في ED-03 و[دراسة الخرائط](Geography-and-Storage.md)؛ تفعيل النسخة في التطبيق بعد G3 فقط. تقبل النقطة بـST_Covers؛ لا buffer/tolerance للخارج |
| ASSET_PHOTO | PK asset_id يضمن صورة واحدة؛ FK RESTRICT؛ bytes1–5,000,000 inclusive، type=image/jpeg أوimage/png مطابق لdecode، sha256 للتدقيق؛ bytes لا تدخل queries القائمة/الخريطة والمؤشرات. بلا filesystem pathname عام |
| AUTH_SESSION | hash ticket key PK؛ user_id FK، issued/idle/absolute expiry UTC وrevoked؛ لا raw cookie مخزن. indexes user/expiry؛ read حي في كل protected request؛ cleanup منتهية وفق سياسة تشغيل |
| OPERATION_OUTCOME | `(actor_id,idempotency_key)` unique؛ method/resource/canonical_payload_hash، outcome=`committed|rejected_no_write` إذا سُجل رفض قطعي، resource_id/result_version/status/code/committed_at. لا حذف مفاتيح التسجيل الناجحة بمهلة قصيرة، كي لا تسمح إعادة متأخرة بمضاعفة الأصل. لا نسخ response يحتوي notes/password/photo؛ tombstone صغير محفوظ واحتفاظه ضمن ED-10 |
| ADMIN_GUARD | صف ثابتid=1 لقفل تغيير دور/نشاط حسابات/provisioning، لا جدول إعدادات صلاحيات عام |

الفهارس المقترحة: GiST(location) WHERE deleted_at IS NULL؛ B-tree(category_id,registered_at,id) للفعال؛ (condition,registered_at,id)؛ (registered_at DESC,id DESC)؛ FK category لجميع الأصول؛ GIN trigram على حقول search_name/search_number المشتقة. الامتدادات PostGIS وpg_trgm مطلوبة في خطة التشغيل؛ لا محرك بحث خارجي.

text length يحسب **Unicode scalar values** بعد trim للأسماء، لا UTF-16 code units أو عدد البايتات. C# تعد Rune، JS يجب ألا يعتمد maxlength وحده؛ DB char_length للـUTF8 يطابق تعريف scalar. لا NFC/تحويل حروف أصلي ضمنيًا؛ رفض Unicode غير صالح/NUL مع خطأ حقل. Emoji المركب قد يحسب عدةscalar؛ هذا تفصيل ENG-06 مقترح يوضح للـQA بfixtures ولا يعيد تعريف القاعدة صامتًا. الملاحظات لا تُtrim افتراضيًا خلاف أسماء الحقول التي اعتمد trim لها.

## 3. القراءة والتاريخ والبحث

هذه مواصفة البحث للمنتج الكامل؛ [خطة R0.1 وطريقة البحث المختصرة](Delivery-Plan.md#first-release-target--src-09-15december2026) توضح أن SRC-10 أدخل البحث النصي بالاسم/الرقم ضمن R0.1 مع التقارب المكاني؛ الفلاتر المجمعة للتصنيف/الحالة/التاريخ تبقى مؤجلة. تدفق البحث عند تنفيذه: React → `POST /api/v1/asset-queries` → normalize على الخادم → parameterized literal substring في PostgreSQL → استجابة واحدة للقائمة والخريطة. فهارس GIN/`gin_trgm_ops` المقترحة تدعم LIKE، لكن الأنماط التي لا تعطي trigrams قد تتطلب scan واسعًا؛ لا نضيف حد3أحرف للأعمال أو ندعي سرعة غير مقاسة. [مرجع PostgreSQL18](https://www.postgresql.org/docs/18/pgtrgm.html#PGTRGM-INDEX).

search normalization دالة مشتركة موثقة: lowercase الإنجليزية؛ أ/إ/آ→ا، ى→ي، ة→ه، إزالة U+0640 وU+064B–065F وU+0670 للتشكيل العربي المتفق عليه. تختبر الأمثلة المستقلة، ولا يسوى رمز Unicode إضافي دون مراجعة أثره. النص الأصلي محفوظ؛ الأعمدة المشتقة تحدث بنفس المعاملة لكل create/update. البحث substring parameterized مع escape لـ% و_ و\، فلا يصبح ما كتبه المستخدم wildcard. search فارغ لا قيد؛ شروط name/number داخل OR ثم AND category/status/date.

`fromDate`/`toDate` في API ISO dates؛ UI DD/MM/YYYY. يحول الخادم `[from 00:00 Asia/Riyadh, next day after to 00:00)` إلى UTC، مما يحافظ على شمول اليوم الأخير. طرف واحد صالح، من>إلى422، لا مقارنة string لتواريخ العرض ولا timezone المتصفح. RegisteredAt الأصلي ثابت؛ العرض محلي. ترتيب العرض registered_at DESC ثم id DESC، تشمل حالة out_of_service وتستبعد deleted_at في كل read عادي، بما فيه photo/proximity.

POST `/asset-queries` يعيد200 و`AssetSearchResult` كاملًا: queryId وasOf وfilter وtotalMatches وitems. ينفذ SELECT واحدًا لـASSET مع projection أدنى وترتيب ثابت؛ count مشتق من نفس array، دون count query منفصل. PostgreSQL statement MVCC يثبت القراءة لحظة الاستعلام فقط؛ لا QUERY_SNAPSHOT أو TTL أو chunks أو معاملة مفتوحة بين الطلبات. response لا تتضمن bytes أو notes أو صفوف صورة. القائمة تقسم نفس items محليًا، والخريطة تستخدم كل items؛ لا viewport filter أو سقف نتائج صامت.

React يحتفظ بمجموعة معروضة واحدة وqueryId للطلب الأحدث؛ يلغي السابق ويتجاهل أي رد متأخر حتى إذا تعذر إلغاؤه. لا يستبدل القائمة والخريطة حتى اكتمال parsing والتحقق من `items.length == totalMatches`؛ فشل/انقطاع النقل يبقي آخر مجموعة موضحًا أنها قديمة مع retry. تبديل الفلتر لا يخلط مجموعتين؛ details تقرأ الحالة الحية وقد ترد404/نسخة أحدث بعد تغير الأصل. authorization يعاد في كل طلب؛ تمسح البيانات عند فقد الجلسة. لا اشتراك realtime ولا ضمان أن صورة نتائج قديمة تعكس كتابة لاحقة. ضغط HTTP وCanvas/cluster وقياس كامل النتيجة بالحجمين مطلوبان بعد التنفيذ. [تحليل حجم serialization](evidence/query-payload-analysis.json) قياس fixture فقط، لا أداء تطبيق.

## 4. الموقع والتقارب

للحدود: `ST_Covers(boundary.geometry, location::geometry)`، boundary صالحة ونسختها معتمدة. وجود النقطة على الخط مقبول بلا buffer؛ bbox فهرسة فقط لا حكم نهائي. GIS QA يجهز inland/coast/island/border fixtures ومصدرها؛ هذا **NOT RUN** قبل المصدر والDB. لا ترقية boundary صامتة أثناء كتابة: تثبيت نسخة نشطة في المعاملة، تغييرها بمراجعة metadata وخطة revalidation للأصول القائمة، دون نقل نقاط أصل تلقائيًا.

للقرب: `ST_DWithin(asset.location, candidate::geography, 10.0, true)` مع GiST، category_id مطابق وdeleted_at IS NULL وid!=editingId. مسافة جغرافية بالمتر، 10 inclusive بلا تقريب إلى integer أو مقارنة درجات. fixtures9.9/10/10.1 تُبنى بطريقة مستقلة وتراجع الدقة مع GIS؛ لا fudge factor يوسع الحد المعتمد. فشل DB/boundary/preflight ليس empty array. المسافة للأصول لا لموضع المستخدم؛ لا GPS شرط.

قائمة candidate tuples ونُسخها مع payloadhash وactor وexpiry تُوقّع كconfirmation token عند التحذير؛ الانتهاء/التغير يعيد التحذير. create وedit المكاني يعيدان الفحص؛ نفس idمستبعد؛ update غير مكاني لا يعيد الفحص غير اللازم إذا الموقع الحالي صالح. لا unique constraint مكاني يمنع أصلين مقصودين في نقطة واحدة.

## 5. معاملات الكتابة والتزامن

| العملية | الحدود وترتيب الضمان | النتيجة المطلوبة |
|---|---|---|
| Asset create | authenticate/live session → transaction/actor shared lock وإعادة تفويض → claim key → category key-share → boundary version → required proximity → insert asset/photo + outcome → commit | رقم واحد وأصل واحد؛ نتيجة بعد commit؛ التحذير409 أو العطل503 بلا حفظ |
| Asset update/delete | الترتيب نفسه ثم asset row lock؛ active predicate وversion==If-Match؛ زيادة version؛ تغيير الصورة/الحذف المنطقي وoutcome في المعاملة | 412 stale، 404 deleted، 428 missing If-Match؛ لا resurrection أو تغيير قديم |
| Category delete مقابل create | delete يأخذ row lock وFK RESTRICT؛ create يأخذ FK/key-share لمنع اختفاء المرجع حتى commit | إما حذف قبل المرجع ثم رفض create، أو create ثم رفض delete؛ لا dangling reference؛ ارتباط أصل محذوف يمنع حذف التصنيف |
| Username/category concurrent insert | unique DB indexes authoritative، UI precheck مساعد فقط؛ catch unique violation →409code مناسب | لا تشابه محرف/تطبيع إضافي يبدل معنى التفرد |
| Active admin changes | transaction يأخذ ADMIN_GUARD FOR UPDATE، ثم locks للفاعل والمستهدف بترتيب id؛ تفويض حي ومنع تغيير الدور/النشاط الذاتي؛ حساب المديرين النشطين ثم update/version/session consequences | لا race بين إيقاف مديرين؛ rollback إذا سيصبح العدد صفرًا؛ يشمل كل مسار قادر على تغيير الدور/النشاط |
| Password reset | lock للفاعل والمستهدف بترتيب ثابت، منع الفعل الذاتي، managed hash، زيادة security_version وإلغاء جلسات المستهدف وتسجيل outcome | الكلمة القديمة لا تعمل والجلسات القديمة لا تواصل الوصول؛ لا كلمة مرور في outcome/log |

ترتيب أقفال موحد في الخدمات (admin guard إن لزم، users مرتبون، category، asset، session/operation)، وتجنب round trips خارج DB أثناء الأقفال. timeout/retry محدود للأخطاء العابرة مع نفس operation key؛ لا retry بمفاتيح جديدة يخلق عمليات إضافية. اختبارات حقيقية باتصالين وbarriers ضرورية؛ mocks لا تثبت هذا التصميم.

## 6. idempotency والنتيجة المجهولة

كل mutation تملك Idempotency-Key UUID يخلقه العميل قبل الإرسال ويعيده لنفس **العملية**. hash canonical للحقول/الصورة/If-Match/method/path، ولا يعتمد multipart boundary. confirmation token المؤقت يستثنى من business hash حتى تتم متابعة التحذير بنفس العملية دون تغيير business payload. تصحيح حقل أو تغيير photoAction يحتاج مفتاحًا جديدًا فقط بعد رفض قطعي يؤكد عدم الكتابة؛ إذا النتيجة مجهولة يتحقق من الأصلي أو يعيده أولًا. استعلام asset-queries وفحص nearby-preview عمليتا قراءة ولا تحتاجان مفاتيح نتائج دائمة؛ تحميهما CSRF وحدود الاستهلاك.

يسجل key/outcome في نفس معاملة الكتابة؛ uniqueness تجعل الطلبين المتزامنين ينتظران نفس النتيجة. عند rollback لا يوجد committed row. replay مطابق يرجع النتيجة المؤكدة بالـid/version و`Idempotent-Replayed:true` بعد تفويض حي. نفس key مع business payload مختلف ينتج409 `IDEMPOTENCY_KEY_REUSED`. مفاتيح create الناجحة لا تنتهي بعد24ساعة لتخلق duplicate لاحقًا. لا يحظر ذلك أصلًا مختلفًا بمفتاح جديد بعد تحذير معتمد. في أوامر الحسابات، request digest المتعلق بكلمة المرور يستخدم server-keyed HMAC؛ لا تخزن الكلمة أو hash مباشر ضعيف قابل للتخمين من هذا السجل، ولا يدخل ذلك ضمن password hash الخاص بـIdentity.

GET `/operations/{key}` للمستخدم المخول يعرض committed info أو202 `unknown`؛ غياب الصف لا يثبت الفشل لأن المعاملة قد تكون جارية. يمكن إعادة نفس الطلب بنفس key؛ لا «failed» من timeout. بعد فقدان رد delete يمكن أن يثبت outcome الاكتمال دون إعادة عرض المحذوف. تغيير صلاحية المستخدم لا يسمح لـreplay بتجاوز التفويض. رفض قطعي قبل الكتابة422/409 معلوم؛ أما انقطاع الرد بعد الإرسال فيبقى unknown حتى يثبت غير ذلك.

## 7. الصورة والاتساق

يرسل metadata مع الصورة الاختيارية في multipart command واحد، مع `photoAction=keep|replace|remove`؛ create يسمح بـkeep بمعنى بلا صورة. replacement لا يمس السابقة حتى نجاح decode وDB commit؛ وremove صريح لا يستنتج من عدم وجود file. يتحقق الحجم والنوع والتوقيع وdecode limits وفحص metadata/EXIF؛ لا executable/SVG/HTML ولا اعتماد على extension/MIME فقط. أسماء الملفات للعرض ولا تدخل paths؛ bytes محفوظة في DB خارج wwwroot. SkiaSharp هو codec المقترح، مع تثبيت نسخة/native dependencies مرخصة ومحدثة عند التنفيذ. decode في مسار بميزانية ذاكرة/وقت وفحص signature/type؛ resource failure يعامل كفشل صورة صريح قابل للمعالجة وفق AC-17، ولا يضاف حد أبعاد تجاري أو إسقاط لقيد5,000,000بايت. حفظ bytes الأصلية المسموحة، وعدم استخراج EXIF في API أو إرسالها لمزود الخرائط. الترخيص والبدائل في [دراسة التخزين](Geography-and-Storage.md).

فشل decode أو الرفع أو المعاملة ينتج رفضًا دون كتابة، أو نتيجة unknown إذا فقد الاتصال؛ لا ينشأ أصل نصف محفوظ. UI يسمح بإعادة المحاولة أو طلب جديد بعد رفض قطعي: keep للصورة السابقة عند الاستبدال، أو بلا صورة للإضافة. remove فعل منفصل، ولا يختار API المتابعة بلا صورة صامتًا. GET photo محمي، مع no-store ونوع ثابت وnosniff؛ المحذوف404. SELECT القائمة لا يسحب bytea؛ تقاس تكلفة الصور والصفحات في خطة الأداء.

لا purge آلي لصور المحذوفات في التسليم الحالي؛ اقتراح90يوم في ED-10 تشغيل مستقبلي يحتاج اعتمادًا؛ tombstone ورقم الأصل ورابط التصنيف تبقى حتى بعد purge للـbytes. لا جدول full business history. sessions المنتهية تنظف وفق السياسة التقنية؛ مفاتيح operations الناجحة لا تزال بما يكسر ضمان عدم إعادة التسجيل. كل هذه التدفقات تصميم مقترح غير منفذ.

## 8. Photo storage boundary — ED-04 / v0.3

واجهة داخلية `IAssetPhotoStore` تحصر قراءة/وضع/إزالة الصورة بمعرف الأصل والسياق المخول؛ خدمات الأصل تقرر الصلاحية وphotoAction والنسخة. واجهة API وحقول الأصل لا تعرض bytea أو pathname أو provider-specific URL. metadata (type/length/hash/version) منفصلة منطقيًا عن payload. **مزود واحد فقط حاليًا: PostgreSQL bytea**؛ عمليتا metadata/bytes تشتركان في DbContext/transaction نفسها. لا generic distributed transaction أو مزود object/file منفذ الآن.

نقل مستقبلي: frozen/read-only cutover أو خطة نسخ incremental يراجعها إصدار مستقل؛ تصدير bytes إلى مفاتيح opaque immutable، مقارنة عدد/hash وحالة المحذوف، تجربة restore، تبديل provider/config بعد تحقق كامل، والإبقاء على نسخة رجوع حتى قبول النقل. مستقبل file/object يحتاج staging غير مرئي → ربط DB ذري → garbage collection للـorphans بعد فترة آمنة؛ فشل الربط لا يزيل القديمة. abstraction لا تخفي اختلاف الاتساق أو تجعل النقل مجانيًا. [مصفوفة السعة والبدائل](Geography-and-Storage.md).
