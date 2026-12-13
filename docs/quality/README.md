# سجلات الجودة والتقييم

- Acceptance-Coverage.csv: صف لكل AC من v0.3، مع روابط التتبع وخانات Test/Run/Bug والدليل. حالة التطبيق حاليًا Not run؛ لا تطبيق منفذ.
- Test-Runs.csv: رأس سجل فقط، يضاف التشغيل الفعلي بعد تنفيذ الاختبارات في وقته؛ لا نتائج تطبيق مصطنعة.
- Skill-Evaluations.csv: رأس سجل تقييم سلوكي؛ حالات المنهجية مخططة ولم تقيم مستقلاً بعد.
- Time-Log.csv موجود في ../tracking مع تمييز المقاس من غير المسجل.

اختبارات skill verifier الخمسة ليست ضمن نتائج قبول التطبيق. لا تملأ Test ID بAC ID على أنه اختبار منفذ، ولا تقبل المخرجات لمجرد خلو خانة Bugs إذا لم تختبر الوظيفة.

## Product Design separation

BA v0.3 approved in SRC-04. Design checks and their failures/retests live under docs/product-design/evidence; they are not application runs. Skill-Evaluations.csv now contains EV-PD-01/02 from the actual bounded self-review and intentional missing-runtime check. It is not an independent model benchmark or proof of cost savings. All 57 application criteria remain NOT RUN.
