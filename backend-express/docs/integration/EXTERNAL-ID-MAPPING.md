# External ID Mapping — Skey ERP ↔ Skey Store

## المبدأ الحاكم

**Primary Key المحلي (UUID) لا يُستبدل ولا يتغير أبداً.** الربط يتم عبر عمود مستقل `external_id` (varchar(100)، فريد، قابل للنص أو الرقم). المعرفات الرقمية من ERP مقبولة وتُخزَّن كنص (`centralSyncService.ts:35-49`).

## المصفوفة

| الكيان | Internal ID | External ID | قيد الفريد | فحص التكرار الخدمي | الحالة |
|---|---|---|---|---|---|
| Product | ‏products.id (uuid) | ‏products.external_id | فهرس فريد جزئي (غير المحذوف) + ‏uq_products_external_id | ربط مرة واحدة فقط؛ إعادة الربط بمعرف مختلف = 409 | ✅ |
| Category | ‏categories.id (uuid) | ‏categories.external_id | فهرس فريد مشابه | نفس قاعدة "مرة واحدة" | ✅ |
| Brand | ‏brands.id (uuid) | ‏brands.external_id | فهرس فريد مشابه | نفس القاعدة | ✅ |
| Customer | ‏users.id (uuid) | **لا يوجد** | — | — | ❌ ناقص (يحتاج Migration لاحقاً بموافقة) |
| Warehouse | **لا جدول في قاعدة المتجر** | — | — | — | ❌ ناقص |
| Order | ‏orders.id (uuid) + ‏orderNumber فريد نصي | لا linkage لـ ERP | ‏orderNumber unique | — | ❌ ناقص |

## آلية المطابقة (منتج)

1. `externalId` (أو `id`) ← بحث حتى ضمن المحذوف ناعماً (يُستعاد السجل بدل تكراره).
2. احتياطياً `sku`.
3. لا وجود ← إنشاء (يتطلب مرجع تصنيف كما في API-CONTRACT §4).
4. `touchExternalId`: إن كان للسجل معرف مركزي مختلف ← ‏409 Conflict صريح.

## آلية حل التصنيف (في upsert المنتج)

`categoryExternalId`/`category_id` ← مطابقة external_id للتصنيف ← تخزين `categoryId` الداخلي. التصنيف غير المزامن ← 400 `does not reference an existing synced category`. **النص الصريح في `category` = UUID أو slug فقط — ليس External ID.**

## سلوكيات حدّية مثبتة

- معرف مركزي > 100 حرفاً ← 400.
- معرف غير نص/رقم ← 400.
- تصنيف محذوف ناعماً ← يُعامل "غير موجود" في مسار المزامنة.
- تصنيف غير نشط ← مرفوض في مسار الأدمن، **مقبول حالياً في مسار المزامنة** (فجوة موثقة في API-CONTRACT §5).

## تغطية الربط الحالية (قاعدة التطوير، قراءة فعلية بتاريخ التدقيق)

Products: ‏1/65 • Categories: ‏1/20 • Brands: ‏0/8 — أي أن الربط الفعلي شبه معدوم حتى تتم مزامنة أولى من ERP.
