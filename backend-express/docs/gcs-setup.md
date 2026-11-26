# إعداد Google Cloud Storage لرفع صور المنتجات

> **ملاحظة:** Google Cloud Storage اختياري. بشكل افتراضي، يقوم التطبيق بحفظ الصور محليًا في مجلد `uploads/products/` دون الحاجة إلى أي حساب سحابي. اتبع هذا الدليل فقط إذا أردت استخدام GCS.

## المتطلبات
- حساب Google Cloud Platform (GCP) نشط
- مشروع GCP
- تمكين Google Cloud Storage API

## الخطوات

### 1. إنشاء Bucket في Google Cloud Storage

#### عبر Google Cloud Console:
1. اذهب إلى [Cloud Storage → Buckets](https://console.cloud.google.com/storage/browser).
2. انقر **Create bucket**.
3. أدخل اسم Bucket فريد عالميًا (مثلاً: `skey-store-product-images`).
4. اختر **Region** مناسبة لموقع مستخدميك (مثلاً: `me-central2` للسعودية).
5. في **Default storage class** اختر `Standard`.
6. في **Access control** اختر **Fine-grained** للسماح بجعل الملفات عامة لكل كائن.
7. انقر **Create**.

#### عبر CLI (gsutil):
```bash
gsutil mb -l me-central2 gs://skey-store-product-images
```

### 2. جعل Bucket عامًا للقراءة

للسماح للتطبيق بعرض الصور عبر روابط عامة:

#### عبر Console:
1. افتح صفحة Bucket.
2. اذهب إلى تبويب **Permissions**.
3. انقر **Grant access**.
4. في حقل **New principals** أدخل: `allUsers`
5. في حقل **Role** اختر: `Storage Object Viewer`
6. انقر **Save**.

#### عبر CLI:
```bash
gsutil iam ch allUsers:objectViewer gs://skey-store-product-images
```

> ⚠️ هذا يجعل جميع الكائنات في الـ Bucket قابلة للقراءة علنًا. تأكد من أن الـ Bucket يحتوي فقط على صور المنتجات العامة.

### 3. إنشاء Service Account

#### عبر Console:
1. اذهب إلى [IAM & Admin → Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts).
2. انقر **Create service account**.
3. أدخل الاسم: `skey-store-storage-uploader`.
4. انقر **Create and continue**.
5. في **Grant roles**, اختر:
   - `Storage Object Admin` (للرفع والحذف والجعل عامًا)
   - أو `Storage Admin` (إذا أردت أيضًا إنشاء/حذف Buckets)
6. انقر **Continue** ثم **Done**.

#### عبر CLI:
```bash
gcloud iam service-accounts create skey-store-storage-uploader \
  --display-name="Skey Store Storage Uploader"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:skey-store-storage-uploader@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.objectAdmin"
```

### 4. إنشاء مفتاح JSON للـ Service Account

#### عبر Console:
1. افتح صفحة الـ Service Account.
2. اذهب إلى تبويب **Keys**.
3. انقر **Add key → Create new key**.
4. اختر **JSON** ثم **Create**.
5. سيتم تحميل ملف JSON تلقائيًا.

#### عبر CLI:
```bash
gcloud iam service-accounts keys create skey-store-gcs-key.json \
  --iam-account=skey-store-storage-uploader@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

### 5. وضع ملف المفتاح خارج Source Code

⚠️ **مهم جدًا:** لا تضع ملف المفتاح أبدًا داخل مجلد المشروع الذي يرفع إلى Git.

#### الخيارات:
- **خيار 1 (موصى به للتطوير):** ضع الملف في مجلد خارج المشروع:
  ```
  C:/secure-keys/skey-store-gcs-key.json
  ```

- **خيار 2 (للإنتاج):** استخدم متغير البيئة `GCS_CREDENTIALS_JSON` بدلاً من الملف:
  ```bash
  # Linux/Mac
  export GCS_CREDENTIALS_JSON="$(cat /path/to/key.json)"
  
  # Windows PowerShell
  $env:GCS_CREDENTIALS_JSON = Get-Content C:\path\to\key.json -Raw
  ```

### 6. تحديث ملف `.env`

افتح `backend-express/.env` وأضف:

```ini
# Google Cloud Storage
GCS_PROJECT_ID=your-project-id
GCS_BUCKET_NAME=skey-store-product-images
GOOGLE_APPLICATION_CREDENTIALS=C:/secure-keys/skey-store-gcs-key.json
```

> ملاحظة: في Windows، يمكنك استخدام مسارات مع `/` أو `\\`.

### 7. التحقق من الإعداد

شغّل سكربت التحقق:

```bash
cd backend-express
npm run gcs:validate
```

إذا نجح، سترى:
```
🎉 Google Cloud Storage is fully configured and ready!
```

### 8. اختبار رفع صورة حقيقية

بعد تشغيل الخادم:

```bash
# 1. تسجيل دخول الأدمن
TOKEN=$(curl -s -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@skeystore.com","password":"admin123"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

# 2. إنشاء منتج
PRODUCT_ID=$(curl -s -X POST http://localhost:3001/api/v1/admin/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Test Product","categorySlug":"fruits","basePrice":10}' | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

# 3. رفع صورة
curl -X POST http://localhost:3001/api/v1/admin/upload/product-image \
  -H "Authorization: Bearer $TOKEN" \
  -F "productId=$PRODUCT_ID" \
  -F "image=@/path/to/image.png"
```

## أذونات مطلوبة للـ Service Account

| الدور | الغرض |
|-------|--------|
| `roles/storage.objectAdmin` | رفع، حذف، وتعديل الكائنات |
| `roles/storage.objectViewer` | قراءة الكائنات (إذا كنت لا تريد رفعًا) |
| `roles/storage.admin` | إدارة كاملة للـ Storage بما في ذلك Buckets |

## 7. تفعيل Google Cloud CDN (موصى به للتطبيقات الكبيرة)

لتحسين أداء تحميل الصور بشكل كبير، يمكنك ربط **Cloud CDN** مع الـ Bucket:

### الفوائد:
- توزيع الصور على خوادم حول العالم (Edge locations).
- تقليل زمن الوصول للمستخدمين.
- تقليل تكلفة GCS (Bandwidth).
- دعم آلاف الصور والمنتجات دون تأثير على الأداء.

### الخطوات:

#### عبر Console:
1. اذهب إلى [Cloud CDN → Load Balancing](https://console.cloud.google.com/net-services/loadbalancing).
2. انقر **Create Load Balancer**.
3. اختر **Application Load Balancer (Classic)**.
4. في **Backend configuration**، اختر **Backend buckets**.
5. أنشئ **Backend bucket** واختر الـ Bucket الذي أنشأته.
6. فعّل **Cloud CDN** في إعدادات الـ backend.
7. أنشئ **Frontend** مع IP خارجي ومنفذ 443 (HTTPS).
8. أنشئ أو اختر شهادة SSL.
9. احفظ Load Balancer.

#### عبر CLI:
```bash
# إنشاء backend bucket مع تفعيل CDN
gcloud compute backend-buckets create skey-store-cdn-bucket \
  --gcs-bucket-name=skey-store-product-images \
  --enable-cdn \
  --cache-mode=CACHE_ALL_STATIC \
  --default-ttl=86400

# إنشاء load balancer (يحتاج IP static وشهادة SSL)
gcloud compute url-maps create skey-store-cdn-map \
  --default-backend-bucket=skey-store-cdn-bucket
```

### إعداد CDN في التطبيق
بعد إنشاء CDN، أضف رابط CDN إلى `.env`:

```ini
GCS_CDN_URL=https://cdn.yourdomain.com
```

أو إذا استخدمت نطاقًا مخصصًا مباشرةً مع GCS:
```ini
GCS_CUSTOM_DOMAIN=https://static.yourdomain.com
```

### WebP و Caching
- التطبيق يحول الصور تلقائيًا إلى **WebP** عند الرفع.
- يتم ضبط `Cache-Control: public, max-age=31536000` على الملفات لضمان تخزينها في CDN لفترة طويلة.

## استكشاف الأخطاء

### خطأ: `Could not load the default credentials`
- الحل: تأكد من ضبط `GOOGLE_APPLICATION_CREDENTIALS` أو `GCS_CREDENTIALS_JSON`.

### خطأ: `Access denied` أو `does not have storage.buckets.list`
- الحل: تأكد من أن الـ Service Account لديه دور `Storage Object Admin` على الأقل.

### خطأ: `Bucket does not exist`
- الحل: تأكد من كتابة اسم الـ Bucket بشكل صحيح في `GCS_BUCKET_NAME`.

### خطأ: `Cannot make object public`
- الحل: تأكد من أن الـ Bucket يستخدم **Fine-grained** access control، أو اجعل الـ Bucket عامًا عبر Bucket Policy بدلاً من `makePublic()`.
