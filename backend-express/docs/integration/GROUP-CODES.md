# ترميز المجموعات (Group Codes) — المتجر ↔ Skey ERP

## الصيغة المعتمدة (مشتقة حتمياً — بلا أي تغيير قاعدة بيانات)

```
GroupCode = GRP-<SLUG بالأحرف الكبيرة مع _ بدل - >
```

- الأمثلة: ‏`groceries` ← **`GRP-GROCERIES`** • ‏`personal-care` ← **`GRP-PERSONAL_CARE`** • ‏`meat` ← **`GRP-MEAT`**.
- **لم نخترع أكواد ERP** (غير متاحة للفحص). هذه أكواد المتجر القياسية المشتقة من الـ `slug` الحالي لكل مجموعة، وتعمل فوراً دون Migration.
- **حالة الأحرف**: غير حساسة (`grp-groceries` = `GRP-GROCERIES`).

## ثبات الكود عند تغيير الـ slug — Phase 3C (Alias-First)

لكي لا يتغيّر كود `GRP-…` إذا عدّل أدمن المتجر الـ `slug`، يعمل المحلّل الآن بترتيب **Alias-First** دون أي تغيير قاعدة بيانات:

1. **الأولوية الأولى — الربط المثبّت (`GROUP_CODE_BINDINGS`)**:
   - **مشترك بين البيئات** (`PRODUCTION_GROUP_CODE_BINDINGS`): يعتمد على `external_id` فقط — حالياً `GRP-LIVE_CENTRAL_CATEGORY → external_id = "ERP-CAT-100456"`. **لا تُستخدم أي UUIDs تطوير في إعدادات الإنتاج.**
   - **بيئة التطوير SQLite فقط** (`DEVELOPMENT_GROUP_CODE_BINDINGS`): تُثبّت UUIDs المجموعات الحالية (الـ12 الرئيسية + `GRP-ELECTRONICS`) على معرفاتها الداخلية الحالية، وتُفعَّل فقط عند `DB_TYPE === 'sqlite'`.
   - **تجاوز اختياري لكل بيئة**: متغير بيئة `GROUP_CODE_BINDINGS_JSON` (كائن JSON `{ "GRP-…": { "categoryId": "…" } }` أو `{ "externalId": "…" }`) — غير مضبوط افتراضياً.
   - **تكرار متعارض** في الربط لنفس الكود بين الطبقات ⇒ رفض فوري **400 `Duplicate or conflicting group code binding`**.
2. **التراجع للخلفي**: أي كود `GRP-…` غير مثبّت يُحل عبر `GRP-<SLUG>` كما كان سابقاً (توافق كامل للمجموعات الجديدة).
3. **فحص الهدف**: أي Binding يشير إلى تصنيف غير موجود أو محذوف ⇒ **422 `CATEGORY_MAPPING_NOT_FOUND`**؛ وغير نشط ⇒ **400 `inactive category`**.
4. **كشف التعارض**: `groupCode` يُقيَّم كقناة مستقلة؛ إن اختلفت المجموعة الناتجة عنه عن `categoryId` أو `categoryExternalId` أو `categorySlug` ⇒ **400 `Conflicting category identifiers`**.

## كيف يُرسل ERP المجموعة مع الصنف (بدون رفض)

في أي طلب إنشاء/تحديث صنف (`POST/PUT /api/v1/products`) أو مزامنة (`POST /api/v1/admin/sync/upsert`):

```json
{"sku":"RICE-1","name":"أرز بسمتي 5 كجم","basePrice":4500,"unit":"piece","groupCode":"GRP-GROCERIES"}
```

يُقبل الحقل بأي من الأسماء: ‏`groupCode` • `group_code` • `shopGroupCode` • `shop_group_code` (كما يُقبل داخل كائن `category.groupCode`).
- إن كان النص يبدأ بـ `GRP-` ← يُحل عبر `slug` المشتق.
- أي قيمة أخرى (مثل `ERP-CAT-100456` أو كود المجموعة في ERP) ← تُحل عبر `external_id` بعد مزامنة المجموعة في المتجر.
- مجموعة غير معروفة ← **422 `CATEGORY_MAPPING_NOT_FOUND`** (لا يُسند الصنف لمجموعة افتراضية خاطئة أبداً).

## جدول المجموعات الرئيسية الحالية في المتجر (بيانات فعلية)

| Group Code | Slug | الاسم | العربية | External ID الحالي | Internal UUID (ثابت) |
|---|---|---|---|---|---|
| `GRP-GROCERIES` | groceries | Groceries | بقالة | — | `23cb16ed-28b4-474a-a475-5dfa400ce23e` |
| `GRP-FRUITS` | fruits | Fruits | فواكه | — | `ae75cc22-3b0a-4f1b-afc1-b41b68df25e2` |
| `GRP-VEGETABLES` | vegetables | Vegetables | خضروات | — | `550aa419-01f5-48d7-b318-5ac7f20d9f76` |
| `GRP-DAIRY` | dairy | Dairy | ألبان | — | `eb0bbce0-832c-49f5-9505-be3e20785d35` |
| `GRP-BAKERY` | bakery | Bakery | مخبوزات | — | `0b2a3312-57ba-4c00-a000-cd1b229c42dd` |
| `GRP-MEAT` | meat | Meat | لحوم | — | `583901ba-f914-440d-81b2-62a66fc66876` |
| `GRP-FROZEN` | frozen | Frozen | مجمدات | — | `24a34a03-7642-4e8b-b837-871877bce8f7` |
| `GRP-BEVERAGES` | beverages | Beverages | مشروبات | — | `531a4c17-5d59-4db8-8ad6-7290518a6ac1` |
| `GRP-PERSONAL_CARE` | personal-care | Personal Care | عناية شخصية | — | `2c6b69b7-feed-4f5f-a451-31e9210dcc7f` |
| `GRP-CLEANING` | cleaning | Cleaning | منظفات | — | `d2117f13-6429-4e77-8a45-6b477dfe2ad0` |
| `GRP-SNACKS` | snacks | Snacks | وجبات خفيفة | — | `f04557e4-85ed-44dd-a2c7-3a34bcd994fd` |
| `GRP-PHARMACY` | pharmacy | Pharmacy | أدوية | — | `89517af4-f4de-4bbe-9e12-9a3c060de37a` |

### التصنيفات الفرعية الحالية
| Group Code | Parent Group | الاسم | Internal UUID |
|---|---|---|---|
| `GRP-ELECTRONICS` | `GRP-GROCERIES` | Electronics | `1f0b05b8-3a79-4db9-8cf3-941198d25c3f` |
| `GRP-PROBE_CHILD` | `GRP-GROCERIES` | Probe Child (اختباري) | `f4a9d36d-1526-4f47-830e-ed6442d832f2` |

### مجموعات اختبارية/تجريبية موجودة في قاعدة التطوير (لا تستخدمها ERP للأصناف الحقيقية)
`GRP-LIVE_CENTRAL_CATEGORY` (مرتبطة بـ `ERP-CAT-100456`) • `GRP-POSTMAN_VERIFICATION_CAT` • `GRP-PROBE_ROOT` • `GRP-PROOF_CATEGORY_171917`.

## خطوة موحّدة مع فريق ERP (لربط Shop Group Code تلقائياً)
1. يضيف فريق ERP عموداً/جدول مطابقة في ERP: `ERP Shop Group Code → Store Group Code (GRP-…)` من الجدول أعلاه.
2. عند مزامنة الصنف يرسل `groupCode: "GRP-…"` (أو `categoryExternalId` إذا فضّلوا استخدام معرفهم بعد مزامنته في `external_id`).
3. التصنيفات الجديدة التي تُزامَن من ERP تحصل تلقائياً على `GRP-<SLUG>` من أول إدراج.

> ملاحظة نظافة بيانات (للتطوير فقط): اسم `Electronics` العربي في قاعدة التطوير يظهر بترميز تالف (`����������`) — بيانات قديمة لم تُمس.
