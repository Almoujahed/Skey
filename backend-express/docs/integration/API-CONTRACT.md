# Skey ERP ↔ Skey Store — API Contract (Phase 2B)

> المصدر الوحيد للمعلومات هنا هو **الكود الحالي الفعلي**. كل مثال JSON ملتقط من الاستجابات الحقيقية أو مستخرج من serializers فعلية. لا يوجد في هذا الملف أي وصف لميزة مستقبلية على أنها موجودة.

## 1) نموذج الاستجابة الموحّد

النجاح:
```json
{"success":true,"data":{ ... },"meta":{ ... }}
```
الفشل (موحّد عبر `src/middleware/errorHandler.ts:26-27`):
```json
{"success":false,"error":{"code":"NOT_FOUND","message":"Product not found"}}
```

## 2) المعرّفات — فصل صارم

| المعرّف | النوع | أين | ملاحظات |
|---|---|---|---|
| Internal ID | UUID v4 | ‏`id` في كل الكيانات | خاص بالمتجر، **لا يُستبدل أبداً** بمعرف ERP |
| ERP External ID | نص أو رقم ≤ 100 | عمود `external_id` | يُضبط **مرة واحدة** ولا يُعاد ربطه بقيمة أخرى (‏`centralSyncService.ts:103-112`) |
| SKU | نص ≤ 100 | عمود `sku` | فريد بين غير المحذوف (فهرس جزئي `Product.ts:20` + فحص خدمي) |
| Category Internal | UUID | ‏`categories.id` | يُحل منه الربط داخلياً |
| Category External | نص ≤ 100 | ‏`categories.external_id` | **الحقل الصحيح لمعرف تصنيف ERP** |

## 3) قراءة الكتالوج (علنية — بلا مصادقة)

| Endpoint | Method | الوصف |
|---|---|---|
| `/api/v1/products?page=&limit=` | GET | قائمة المنتجات |
| `/api/v1/products/search?q=` | GET | بحث |
| `/api/v1/products/:uuid` أو `/products/:slug` | GET | تفاصيل (يُجرّب UUID أولاً) |
| `/api/v1/products/:id/price` | GET | السعر الفعّال |
| `/api/v1/products/:id/stock` | GET | المخزون |
| `/api/v1/categories` | GET | الأصناف (متضمنة `parentId`) |
| `/api/v1/categories/:uuid/products` | GET | منتجات تصنيف |
| `/api/v1/brands` | GET | العلامات |

**Pagination عبر Headers**: ‏`X-Total-Count` و ‏`X-Page-Count` + وسائط `?page=&limit=`.

أمثلة حقيقية ملتقطة:
```json
GET /api/v1/products/.../price  →  {"success":true,"data":{"productId":"b494b355-…","price":45}}
GET /api/v1/products/.../stock  →  {"success":true,"data":{"productId":"b494b355-…","stock":0}}
404 → {"success":false,"error":{"code":"NOT_FOUND","message":"Product not found"}}
```

## 4) المزامنة المركزية (ERP → Store) — JWT Admin اليوم

| Endpoint | Method | الجسم | ملاحظات |
|---|---|---|---|
| `/api/v1/admin/sync/upsert` | POST | `{entity:"category"\|"product"\|"brand", records:[…]}` | عزل لكل سجل + نتائج بنفس ترتيب الإدخال؛ 200 عند نجاح الكل، و**207** مع `success:false` و`failed>0` عند أي فشل جزئي؛ الآباء يُعالَجون قبل الأبناء تلقائياً |

**استجابة الدفعة**: `data: { entity, total, created, updated, failed, results: [{ index, status: "ok"|"failed", action?, id?, externalId?, error?: { code, message } }] }`. سباق الفهرس الفريد يُعاد كـ **409 CONFLICT** (آمن للإعادة)، والدورات الهرمية متعددة المستويات مرفوضة.
| `/api/v1/admin/sync/lookup` | GET | `?entity=&externalId=` | يدعم فقط `category` و`product` و`brand` |

**أسماء الحقول المقبولة فعلاً في سجل المنتج** (camel و snake):
`externalId` أو `id` (نص/رقم ≤100) • `sku` • `name` • `unit` • `categoryId`/`category_id` • `categoryExternalId` • `brandExternalId` • `basePrice`/`price`/`regular_price` • `salePrice`/`sale_price` • `stockQuantity`/`stock_quantity` • `slug` • `isActive` • `nameAr` • `description`.

**قواعد مطابقة المنتج**: ‏① `externalId` ثم احتياطياً `sku`؛ ② لا تكرار عند إعادة الإرسال؛ ③ **الإنشاء يتطلب مرجع تصنيف** (`categoryExternalId` أو `categoryId`) — ‏`centralSyncService.ts:351-354`؛ ④ التحديث لا يتطلبه؛ ⑤ من دون `sku` ولا معرف مركزي: ‏400 `product record needs at least a sku or a central id`.

**قواعد مطابقة التصنيف**: ‏① `externalId` ثم احتياطياً `slug`؛ ② يلزم `name` أو `externalId`؛ ③ **يدعم `parentExternalId` (و`parent_id`)** — يحل الأب عبر external_id للتصنيف المزامن، ويرفض الأب غير الموجود والربط الذاتي والدورات المباشرة.

## 5) حل التصنيفات في مسار الأدمن — أولوية صارمة

الأولوية: ‏`categoryId` ← `categorySlug` ← `categoryExternalId` ← كائن `category` (‏`productAdminService.ts:resolveCategoryIdentifier` — مشتركة بين الإنشاء والتحديث).

- **يُقبل snake_case أيضاً**: ‏`category_id` و`category_external_id` و`category_slug` — ويُقبل `category_id` **رقماً** (يُحوَّل لنص: UUID يُفهم كمعرف محلي، وغير UUID — مثل معرف ERP الرقمي `123` — يُفهم كـ `categoryExternalId`).
- **ترميز المجموعات القياسي**: يُقبل `groupCode` / `group_code` / `shopGroupCode` / `shop_group_code` بصيغة `GRP-<SLUG>` (مثال: `GRP-GROCERIES`، `GRP-PERSONAL_CARE`) — مشتقة من الـ slug بلا أي أعمدة جديدة. التفصيل الكامل وجدول المجموعات الحالية في `GROUP-CODES.md`.
- `categoryId` يجب أن يكون **UUID صالحاً** وإلا 400: ‏`categoryId must be a valid UUID — use categorySlug or categoryExternalId for non-UUID identifiers`.
- **`category` كنص صريح يقبل UUID أو slug فقط — لا يقبل ERP External ID مباشرة** (:335-341). معرف ERP يُرسل في `categoryExternalId` أو `category_id`.
- غير الموجود ← ‏422 `CATEGORY_MAPPING_NOT_FOUND`؛ غير النشط ← 400 `references an inactive category` (مسار الأدمن).
- عند غياب كل المرشحات ← 400: ‏`categoryId is required — provide categoryId (UUID), categorySlug, categoryExternalId, or a category object (or snake_case category_id / category_external_id / category_slug)`، ويُسجَّل الخادم **أسماء الحقول المستلمة فقط** (بلا قيم) لتشخيص الحمولة.
- **ملاحظة توثيقية**: عبارة `Categories must be valid` **غير موجودة في الكود الحالي** (بحث شامل = لا نتائج).
- **ثبّتنا الفجوة وأُغلقت**: مسار central-sync يفرض الآن نشاط التصنيف مثل مسار الأدمن تماماً (`inactive synced category` = 400).

## 6) المصادقة والنطاقات (Phase 1 — مستقلة عن JWT)

- مفاتيح خدمات عبر env فقط؛ **معطلة افتراضياً** وكل مسارات `/api/v1/integration/*` ترد 503 `SERVICE_AUTH_DISABLED` وهي معطلة.
- التفعيل: `SERVICE_AUTH_ENABLED=true` + `SERVICE_API_KEYS=[{"name","key≥16","scopes":[…]}]`.
- الرأس: `X-API-Key: …` أو `Authorization: Bearer …`. توكن JWT بشري **يُرفض** (401).
- `GET /api/v1/integration/health` يتطلب scope ‏`integration:health` (نقطة تحقق، لا تقرأ بيانات).

## 7) ما لا يوجد حتى الآن (صراحة)

- **استعلام وتصدير الطلبات للقراءة أصبح متاحاً**: `GET /api/v1/integration/orders` (تصدير بفلاتر `status/dateFrom/dateTo/page/limit`) و`/orders/by-number/:orderNumber` و`/orders/:id` — كلها بنطاق خدمة `orders:read` فقط وعلى بيانات المتجر. **لا يوجد بعد**: تصدير آلي لـ ERP (push)، أو idempotency خارجية، أو ربط `erp_reference` بـ ERP فعلي.
- **لا يوجد تفعيل تلقائي لمزامنة الأسعار**: القراءة الحيّة من ERP وTTL الكاش (5 ثوانٍ للسعر) موجودتان، لكن لا webhook/polling ولا آلية دفع من ERP. وأي كتابة سعر/مخزون عبر `upsertProduct` تمر بحارس `assertLocalStockAuthority()` الذي **يرفضها في وضع `SKEY_MODE=skey`** (`inventoryPort.ts:24-29`) — أي أن نمط نقل السعر عبر هذا المسار في وضع الإنتاج يحتاج قراراً معمارياً قبل Phase 3.
