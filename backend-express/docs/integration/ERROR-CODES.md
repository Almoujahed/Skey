# Error Codes — Skey Store API

كل الأخطاء تُعاد بالغلاف الموحّد: `{"success":false,"error":{"code":"…","message":"…"}}` (أحياناً `details`).

## رموز التطبيق (‏`src/utils/errors.ts`)

| HTTP | code | متى |
|---|---|---|
| 400 | VALIDATION_ERROR | أي تحقق من البيانات (رسائلها نصية دقيقة وموثقة في API-CONTRACT) |
| 401 | AUTHENTICATION_ERROR | JWT مفقود/غير صالح |
| 403 | AUTHORIZATION_ERROR | صلاحية غير كافية |
| 404 | NOT_FOUND | مورد غير موجود |
| 409 | CONFLICT | تعارض حالة (تكرار فريد، إعادة ربط معرف مركزي، حالة غير قابلة للانتقال) |
| 409 | PRICE_CHANGED | أسعار تغيرت منذ عرض السلة (تفاصيل في `details`) |
| 422 | CATEGORY_MAPPING_NOT_FOUND | لا تصنيف محلي يطابق المعرّف المرسل — **زامِن التصنيف أولاً أو أرسل معرفاً محلياً صالحاً** |
| 429 | RATE_LIMIT_EXCEEDED | الحد: 100 طلب/دقيقة عام، 5/15د على /auth |
| 503 | SERVICE_UNAVAILABLE | خدمة غير متاحة |
| 503 | SKEY_UNAVAILABLE | تكامل ERP غير جاهز/مؤكد المخطط |

## رموز مصادقة الخدمات (Phase 1 — ‏`src/middleware/serviceAuth.ts`)

| HTTP | code | متى |
|---|---|---|
| 503 | SERVICE_AUTH_DISABLED | المصادقة الخارجية معطلة (الافتراضي) — fail-closed |
| 401 | SERVICE_AUTH_REQUIRED | لا مفتاح في `X-API-Key` ولا Bearer |
| 401 | SERVICE_AUTH_INVALID | مفتاح غير صحيح |
| 403 | SERVICE_SCOPE_DENIED | المفتاح صحيح لكن ينقصه نطاق مطلوب |

## أمثلة حقيقية

```json
{"success":false,"error":{"code":"NOT_FOUND","message":"Product not found"}}
{"success":false,"error":{"code":"SERVICE_AUTH_DISABLED","message":"External service authentication is disabled."}}
```

**ملاحظة**: عبارة `Categories must be valid` ليست من هذا النظام — لم تُعثر عليها في الكود الحالي.
