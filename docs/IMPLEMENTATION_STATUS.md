# حالة التنفيذ الصادقة — V3

التصنيفات: **D** = تفاعل محلي تجريبي على نفس المتصفح؛ **R** = واجهة أو عرض جزء من المتطلب؛ **F** = موثق للتطبيق مستقبلاً في backend حقيقي؛ **N** = لا يوجد حالياً.

| الوظيفة | الوضع | الملاحظة |
| --- | --- | --- |
| هوية V2، صفحات عربية RTL، الوضع الداكن | D | يحتفظ بأصول V2 ويضيف تصميم V3 |
| دخول و24 حساباً تجريبياً وصلاحيات أقسام | D | بدون أمان حقيقي أو مزامنة بين الأجهزة |
| الأدمن يشاهد ويعدّل الصلاحيات لكل حساب | D | تعديل state فقط، ليس Auth/RBAC سيرفر |
| 8 أقسام وأدوار مبيعات ومدير مبيعات | D | القيود الفرعية لأدوار المبيعات تجريبية |
| 3 أشهر بيانات أوردرات وهمية، charts، KPIs | D | بيانات مصطنعة، ليست أداء نظيف الحقيقي |
| موافقات المدير وتحديث حالة الطلب | D | المحلي يعمل؛ لا sync حقيقي بين أجهزة |
| V2 Inbox والردود/الذكاء الاصطناعي | R/F | محادثات تمثيلية؛ ربط المنصات وAI مستقبلاً |
| حجوزات 30 يوم، المناطق، مدد، المرونة، إلغاء | D | تحقق تضارب داخل الديمو، الإنتاج يحتاج معاملات ذرّية |
| نموذج خدمة وأسعار 3 جداول قديمة + سخانات | D | الصيانة والخلطات تحتاج اعتماد قواعد دقيقة |
| تقرير PDF | R | عبر نافذة الطباعة Save as PDF، ليس توليد PDF خادم |
| JPEG لحجوزات يوم | D | Canvas في متصفح حديث، حصراً الكول سنتر تجريبياً |
| تسويق فيديو/بوست، سكربتات، versions، tags | D | لا تخزين سحابي للمرفقات |
| طلب موافقة يوسف على المحتوى | D | محلي في نفس المتصفح |
| تقارير Meta/TikTok الشهرية اليدوية | D | لا استيراد تلقائي أو ربط بحملات |
| مشاهير وتعاونات | D | نماذج بيانات تجريبية |
| مبيعات B2B/B2C، تحويل lead للكول سنتر | D | لا ربط رسائل حقيقي |
| عقود B2B دورية | R/F | بيانات أساسية ومشاهدة/تقرير، تنفيذ الزيارات المتكررة مستقبلاً |
| مراقبة فرق/زيارات وخطوات العمل | D | أزرار تغيّر الحالة، بلا GPS فعلي |
| تواصل مسؤول الفريق والكول سنتر | R/F | محاكاة رسائل؛ الاتصال الحقيقي مسؤولية تكامل مستقبلي |
| تنبيهات التأخير وساعة 6 مساءً والتذكير 6 أشهر | F | مقترحة بالـevent architecture وليس إرسالاً فعلياً |
| نواقص المخزن وتقدير مواد الأسبوع | D | معادلة فلاتر/رولات تجريبية |
| مشتريات وسحب وتلف، قيم مالية، عهد فرق | D | دفتر محلي لا يعادل محاسبة معتمدة |
| حوالة Pending ثم موافقة المحاسب | D | لا تحقق مصرفي حقيقي، وصل تجريبي نصي |
| طلب سلفة، خصم، غياب، رواتب وبونص | D/R | بونص 7 تانكيات منفذة؛ payroll بحاجة محرك أجور حقيقي |
| مصروفات دورية والميزانية الشهرية للترويج | R | عرض/إجراءات تجريبية؛ scheduler غير موجود على Pages |
| Audit محفوظ للديمو | D | محلي ويمكن العبث به، الإنتاج سجل سيرفر append-only |
| Backend Node API مرجعي | D منفصل | يعمل محلياً، **غير متصل بالواجهة**، no DB أو real Auth |
| Postgres schema وAPI/outbox والأحداث | F | مواصفات تمهيدية للمبرمج |
| تطبيق PWA، Push notifications، AI/live channels | F | ليس ضمن demo GitHub Pages |

إذا اختلف سلوك الديمو عن المتطلب المفصل، **ملف البرومبت المرجعي وPRD يحددان الهدف الإنتاجي**، مع فصل واضح بين المطلوب والمنفذ فعلياً.


## UI/UX Mobile Refresh (2026-11-30)
- **Implemented in browser demo:** all-page blue gradient section hero, floating phone bottom dock, revised onboarding login, role selection sheet, dark theme design, refined forms, single-purpose cards, progressive KPIs (4 shown, all expandable), mobile labeled-row tables, full-height bottom sheets, swipe-to-close and motion reduction.
- **Preserved:** original V3 feature/data model, eight sections, existing modal action handlers and business logic.
- **Verified:** 28 Node VM frontend checks and 10 demo API checks. No claim of actual device screenshot visual QA or production-ready server.
- **Outstanding:** mobile device visual QA, live data synchronization, secure roles, external notifications and real integrations.
