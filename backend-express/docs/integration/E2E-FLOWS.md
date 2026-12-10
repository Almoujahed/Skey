# End-to-End Integration Flows — الوضع الحالي (موثق فقط)

> هذه التدفقات تصف **ما يفعله الكود اليوم فعلاً**، مع الإشارة الصريحة لما ينقص. لا تفترض وجود خطوة غير مذكورة.

## التدفق 1: مزامنة تصنيف من ERP (الموجود)

1. ERP يستدعي `POST /api/v1/central-sync/upsert` — JWT Admin (اليوم) أو مفتاح خدمة (Phase 1 عند تفعيله):
   `{ "entity": "category", "records": [{ "externalId": "ERP-CAT-10", "name": "مشروبات", "isActive": true }] }`
2. المتجر: مطابقة externalId ← تحديث أو إنشاء ← `external_id` يُضبط مرة واحدة ← إبطال كاش الأصناف.
3. الاستجابة لكل سجل: `{ "category": { … }, "action": "created" | "updated" }`.
4. **الحدود**: لا دعم للأب (flat)، والتصنيف غير النشط يُزامَن لكن ربط المنتجات به مسموح في هذا المسار.

## التدفق 2: مزامنة منتج من ERP (الموجود)

1. يسبقه التدفق 1 (الإنشاء يتطلب مرجع تصنيف).
2. `{ "entity": "product", "records": [{ "externalId": "ERP-P-900", "sku": "SKU-900", "name": "…", "basePrice": 25, "categoryExternalId": "ERP-CAT-10", "stockQuantity": 40 }] }`
3. المتجر: مطابقة externalId ثم sku ← إنشاء/تحديث ← حل التصنيف الخارجي إلى UUID داخلي.
4. إعادة الإرسال نفسه = تحديث، لا تكرار (مثبت باختبار `integrationContract.test.ts`).
5. **الحدود**: في وضع `SKEY_MODE=skey` تُرفض كتابات السعر/المخزون عبر هذا المسار (`assertLocalStockAuthority`) — يجب حسم قناة السعر قبل الإنتاج.

## التدفق 3: قراءة الكتالوج من ERP (الموجود)

`GET /api/v1/products?page=1&limit=50` (علني) + Headers `X-Total-Count/X-Page-Count`؛ ‏`/products/:id/price` و `/stock` لكل منتج. لا مصادقة حالياً — يُنصح باستخدام مفتاح خدمة عند توفره (قرار لاحق).

## التدفق 4: الطلبات (غير الموجود — تصميم مقترح فقط)

**اليوم**: الطلب يُنشأ داخلياً (`POST /api/v1/orders` بتوكن المستخدم) وينتهي عند قاعدة المتجر. لا استعلام برقم الطلب، لا تصدير، لا حالة مزامنة.
**المطلوب مستقبلاً (Phase 6، بموافقة)**: endpoint استعلام برقم الطلب + تصدير دفعي + idempotency + سجل إرسال. لا شيء منه منفذ.

## Postman — إعدادات عامة

- Base URL محلي: `http://localhost:3001` • إنتاج: نطاق Vercel المعتمد لديك.
- Headers عامة: `Content-Type: application/json`؛ للأدمن أضف `Authorization: Bearer <user-jwt>`؛ للتكامل (عند تفعيله) `X-API-Key: <service-key>`.
- **لا تضع أي مفتاح حقيقي داخل مجموعات Postman المشتركة** — استخدم متغيرات بيئة.
