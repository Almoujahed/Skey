# SKEY-ERP-API-FIELD-MAPPING.md — توثيق الحقول المتبادلة (Skey ERP ↔ Skey Store)

> **تنبيه منهجي إلزامي**: هذا المستند يوثّق **ما يستقبله ويحفظه Backend الخاص بـ Skey Store فعلياً في الكود الحالي**. لا يوجد في هذه البيئة اتصال فعلي بـ Skey ERP ولا وثائق رسمية منه؛ لذلك فإن **أسماء الحقول في ERP واستجاباته الفعلية مصنّفة `UNKNOWN`** ولم يتم اختلاق أي استجابة أو حقل.

## 1) مصادر التحقق في الكود
- المزامنة المركزية: `src/services/business/centralSyncService.ts` + `src/controllers/centralSyncController.ts` (`POST /api/v1/admin/sync/upsert` — JWT أدمن حالياً).
- المحلّل الموحّد للتصنيفات: `src/services/business/categoryIdentityResolver.ts`.
- إنشاء/تحديث المنتجات: `src/services/business/productAdminService.ts` (`POST /api/v1/products` و`PUT /api/v1/products/:id`).
- مصادقة الخدمات: `src/middleware/serviceAuth.ts` (معطلة افتراضياً).

## 2) مصفوفة الحقول — Products (الأصناف)

| الحقل الوظيفي | ما يستقبله Store Backend | النوع | إلزامي؟ | Mapping / الجدول.العمود | Default / ملاحظات | في ERP |
|---|---|---|---|---|---|---|
| Product External ID | `externalId` أو `id` | نص أو عدد صحيح ≤100 | مطلوب أو `sku` | `products.external_id` (فريد) | يُضبط مرة واحدة؛ الأصفار البادئة للنص فقط (`"007"`) | UNKNOWN |
| Product Name | `name` | نص ≤255 | مطلوب عند الإنشاء | `products.name` | — | UNKNOWN |
| SKU | `sku` | نص ≤100 | مطلوب عند الإنشاء | `products.sku` (فريد جزئي غير المحذوف) | وسيلة مطابقة احتياطية | UNKNOWN |
| Barcode | `barcode` | نص اختياري | اختياري | `products.barcode` (فريد جزئي) | — | UNKNOWN |
| Description | `description` / `descriptionAr` | نص | اختياري | `products.description` / `description_ar` | — | UNKNOWN |
| Unit | `unit` | نص ≤50 | مطلوب في الأدمن / اختياري في المزامنة | `products.unit` | `piece` في المزامنة | UNKNOWN |
| Package / عبوة | — | — | — | — | **غير موجود في الكيانات الحالية** | UNKNOWN |
| Batch / دفعة | — | — | — | — | **غير موجود في الكيانات الحالية** | UNKNOWN |
| Product Status | `isActive` | boolean | اختياري | `products.is_active` | `true` | UNKNOWN |
| Brand External ID | `brandExternalId` / `brand_id` | نص ≤100 | اختياري | `products.brand_id` (يُحل من `brands.external_id`) | — | UNKNOWN |

## 3) مصفوفة الحقول — Categories / Groups (التصنيفات والمجموعات)

| الحقل الوظيفي | ما يستقبله Store Backend | النوع | إلزامي؟ | Mapping / الجدول.العمود | ملاحظات | في ERP |
|---|---|---|---|---|---|---|
| Category Internal ID | `categoryId` (UUID فقط) أو `category_id` إذا كان UUID | UUID | بديل لبقية المرشحات | `categories.id` → `products.category_id` | لا يُقبل غير UUID في `categoryId` | UNKNOWN |
| Category External ID | `categoryExternalId` / `category_external_id` / `category_id` (غير UUID) / `category.external_id` | نص/رقم صحيح ≤100 | بديل | يُحل إلى UUID عبر `categories.external_id` | مرة واحدة (set-once) | UNKNOWN |
| Category Name | `name` / `nameAr` | نص ≤100 | مطلوب أو `externalId` عند مزامنة التصنيف | `categories.name` / `name_ar` | — | UNKNOWN |
| Group Code | `groupCode` / `group_code` / `shopGroupCode` / `shop_group_code` (وداخل `category.groupCode`) | نص ≤100 | اختياري | قناة مستقلة في المحلّل | `GRP-<SLUG>` أو كود مثبّت Alias-First أو `external_id` | UNKNOWN (لا يوجد Shop Group Code مؤكد) |
| Category Slug | `categorySlug` / `category_slug` / `slug` | نص ≤100 | اختياري | `categories.slug` | غير حساس لحالة الأحرف عند الحل | UNKNOWN |
| Parent Category | `parentExternalId` / `parent_id` | نص ≤100 | اختياري | `categories.parent_id` | الآباء يُعالَجون قبل الأبناء + منع الدورات العميقة | UNKNOWN |
| Category Active | `isActive` | boolean | اختياري | `categories.is_active` | غير النشط يُرفض عند ربط المنتج (400) | UNKNOWN |

## 4) مصفوفة الحقول — Pricing (الأسعار)

| الحقل الوظيفي | ما يستقبله Store Backend | النوع | Mapping / العمود | ملاحظات | في ERP |
|---|---|---|---|---|---|
| Base Price | `basePrice` / `price` / `regular_price` | رقم ≥0.01 (منزلتان) | `products.base_price` (decimal(10,2)) | مطلوب عند إنشاء منتج | UNKNOWN |
| Sale Price | `salePrice` / `sale_price` | رقم ≥0 | `products.sale_price` | السعر الفعّال = `salePrice ?? basePrice` | UNKNOWN |
| Price Version | `priceVersion` / `price_version` | نص ≤64 | `products.price_version` | اختياري (M3) | UNKNOWN |
| Currency | — | — | لا يوجد في upsert (ثابت `YER` افتراضياً في الدفع) | **غير مدعوم في عقد upsert الحالي** | UNKNOWN |
| Tax | — | — | أعمدة كيان `tax_rate`/`tax_amount` غير مقبولة في upsert | **غير مدعوم في upsert** | UNKNOWN |
| Last Updated Price | `updatedAt` / `updated_at` / `lastModified` / `last_modified` | ISO date أو epoch | يُستخدم لحارس القدم فقط (لا يُخزن كوقت ERP) | سماحية انزياح 5 دقائق | UNKNOWN |

## 5) مصفوفة الحقول — Inventory & Warehouses (المخزون والمستودعات)

| الحقل الوظيفي | ما يستقبله Store Backend | النوع | Mapping / العمود | ملاحظات | في ERP |
|---|---|---|---|---|---|
| Stock Quantity | `stockQuantity` / `stock_quantity` | رقم ≥0 | `products.stock_quantity` | يُرفض محلياً في وضع `SKEY_MODE=skey` | UNKNOWN |
| Available / Reserved Qty | — | — | — | **غير مدعومين في عقد upsert الحالي** | UNKNOWN |
| Warehouse ID / External ID / Name | — | — | لا جدول مستودعات في قاعدة المتجر | مسار `/warehouses` يقرأ من `skeyDataService`/`demoCatalog` موسوم `demo: true` | UNKNOWN |
| Stock Movement | لا يُستقبل خارجياً | — | `inventory_movements` (داخلي ذري عند الخصم/الاسترجاع) | سجل داخلي (M3) | — |

## 6) مصفوفة الحقول — Synchronization & Auth (المزامنة والمصادقة)

| الحقل | ما يستقبله Backend | ملاحظات |
|---|---|---|
| `entity` | `"category"` \| `"product"` \| `"brand"` | في `POST /api/v1/admin/sync/upsert` |
| `records` / `record` | مصفوفة 1..500 أو كائن واحد | نتيجة مستقلة لكل سجل؛ 200 للنجاح الكامل، 207 عند فشل جزئي |
| `createdAt` | غير مقبول من الخارج | يولّده المتجر محلياً |
| Sync Status | غير مخزن كعمود | يظهر في استجابة الدفعة فقط (`created/updated/failed`) |
| `External Reference` للطلب | عمود `orders.erp_reference` موجود (M3) | لا يوجد مسار خارجي لكتابته بعد |
| المصادقة | JWT أدمن للمزامنة الحالية؛ مفتاح خدمة `X-API-Key`/`Bearer` لمسارات `/api/v1/integration/*` (معطلة افتراضياً) | لا تُرسل الأسرار في الجسم |

## 7) أمثلة JSON (عقد Store Backend الحالي — وليست استجابات ERP حقيقية)

**طلب مزامنة تصنيف ثم منتج**:
```json
{"entity":"category","records":[{"externalId":"DEMO-CAT-01","name":"بقالة","slug":"groceries","isActive":true}]}
```
```json
{"entity":"product","records":[{"externalId":"DEMO-PROD-01","sku":"RICE-1","name":"أرز بسمتي","basePrice":25,"unit":"piece","categoryExternalId":"DEMO-CAT-01","stockQuantity":40,"isActive":true}]}
```

**استجابة نجاح جزئي (HTTP 207 — من كود Store Controller)**:
```json
{"success":false,"data":{"entity":"product","total":2,"created":1,"updated":0,"failed":1,"results":[{"index":0,"status":"failed","error":{"code":"CATEGORY_MAPPING_NOT_FOUND","message":"No local category matches categoryExternalId 'MISSING' — sync the category from ERP first or send a valid local identifier"}},{"index":1,"status":"ok","action":"created","id":"<store-uuid>","externalId":"DEMO-PROD-01"}]}}
```

**استجابة قراءة منتج من Store API (حقيقية من بيئة التطوير المحلية)**:
```json
{"success":true,"data":[{"id":"b494b355-d654-4c8e-bc1e-d7f3b0557252","externalId":"ERP-PROD-90001","sku":"SKU-LIVE-C1","categoryId":"97d8fef8-5f68-47f8-a30a-ff5cd04fb94f","basePrice":45,"salePrice":null,"stockQuantity":0,"isActive":true}]}
```

## 8) ما يحتاجه المهندس محمد للتأكيد النهائي
1. **عينة JSON فعلية (بدون أسرار)** من طلب مزامنة الأصناف والتصنيفات في ERP (لقطات الشاشة السابقة أظهرت أخطاء `categoryId is required` و`ordNo` دون كشف الحمولة).
2. **أسماء الحقول الفعلية في ERP** لكل صنف/تصنيف (خصوصاً Shop Group Code ووحدة القياس والعبوة والدفعة).
3. **دورة حياة المخزون والطلبات في ERP** (الحجز، تأكيد البيع، الإلغاء، المرتجعات) ووثائق API الرسمية + بيئة Sandbox.
4. **سياسة الأسعار**: العملة، الضرائب، وهل الأسعار تختلف حسب الفرع أو العميل.
