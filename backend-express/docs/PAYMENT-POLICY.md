# SKEY STORE — PAYMENT POLICY

> المصدر الوحيد للحقيقة: `src/config/paymentPolicy.ts`
> تاريخ الاعتماد: 2026-12-07

## حالات وسائل الدفع

| # | الوسيلة | الرمز | الحالة | قابلة للاختيار؟ |
|---|---------|-------|--------|------------------|
| 1 | Cash on Delivery (الدفع عند الاستلام) | `cash` | **ENABLED** | ✅ نعم |
| 2 | Visa / Mastercard | `card` | **PENDING_PROVIDER** | ❌ لا |
| 3 | Yemeni E-Wallets (المحافظ الإلكترونية اليمنية) | `wallet` | **PENDING_PROVIDER** | ❌ لا |
| 4 | Bank Transfer (التحويل البنكي) | `bank_transfer` | **PENDING_VERIFICATION** | ❌ لا |

## القواعد الملزمة

1. `POST /api/v1/orders` يقبل **وسائل `enabled` فقط** (اليوم: `cash` حصراً). أي وسيلة أخرى تُرفض بـ **400** مهما أرسلت الواجهة.
2. الوسائل المعلّقة تظهر في `GET /api/v1/orders/payment-methods` لأغراض الشفافية والتوثيق مع حقول:
   `status` (enabled | pending_provider | pending_verification)، `selectable`، `customerNote`.
   الحقل `isActive` (القديم) يبقى للتوافق ويساوي `status === 'enabled'`.
3. الواجهة تعرّض الوسائل المفعّلة للاختيار، وتعرض المعلّقة معلّمةً (معطّلة + سبب).
4. **COD**: يُنشأ الطلب بـ `paymentStatus = 'pending'` ويبقى كذلك حتى يستلم المتجر المبلغ فعلياً عند التسليم. التسليم وحده لا يساوي تحصيلاً نقدياً موثقاً في دفتر دفع مستقل (يُدرس في مرحلة لاحقة بموافقة).
5. لا يحق للعميل ولا للواجهة تعيين `paymentStatus = paid` — الحالة تتحدث عبر Backend فقط.

## تفعيل وسيلة إلكترونية مستقبلاً (M2+)

1. إتمام التعاقد مع المزود (MEPS / Omno — موثّقان كخيارات يمنية) + Sandbox + Webhook secret.
2. بناء `PaymentProviderAdapter` للمزود ومحوّل Webhook موقّع.
3. تحديث `paymentPolicy.ts`: نقل الوسيلة إلى `enabled`.
4. لا تغيير في العقد أو قاعدة البيانات مطلوب عندئذ.

## الاختبارات

- `tests/orderPaymentMethod.test.ts` — رفض الوسائل غير المفعّلة وقبول COD.
- `tests/paymentPolicy.test.ts` — سلامة السياسة (4 وسائل، cash وحيدة enabled/selectable).
- `tests/paymentSystem.test.ts` — دفتر المدفوعات + التدقيق + idempotency: COD (إنشاء/تحصيل
  idempotent/التسليم لا يدفع/الطلبات القديمة)، التحويل البنكي (مرجع فريد/تقديم/اعتماد/رفض/
  منع الازدواج)، idempotency الطلبات، Webhooks الموقّعة وتكرارها، رفض MEPS وهو غير مهيأ.

## المعمارية المنفذة (M2)

Checkout → PaymentService → (COD | مطابقة بنكية يدوية | MEPS Adapter خامل) → Ledger + Audit.

- الجداول الجديدة: `payments` (دفتر، صف لكل محاولة)، `payment_audit` (تدقيق غير قابل للتعديل)،
  `idempotency_keys` (مفاتيح إعادة الإرسال الآمنة).
- ملف الإنتاج: `scripts/migration-m2-payment-system.sql` — **معروض للمراجعة، لم يُنفذ على
  Production**. SQLite المحلي تديره `synchronize` تلقائياً.
- مسارات جديدة: `/api/v1/payments/bank-transfer/*`، `/api/v1/payments/webhooks/:provider`،
  وتحت `/api/v1/admin/payments/*` (الدفعة/المطابقة/التحصيل/التدقيق).
- MEPS: `src/services/payments/mepsAdapter.ts` — خامل؛ يبدأ العمل فقط بعد اعتمادات التاجر
  (`MEPS_API_KEY`، `MEPS_WEBHOOK_SECRET`) ووثائق API الرسمية.
