# Skey Store — Frontend ↔ Backend API Contract

**Backend base (production)**: `https://skey-store-backend.vercel.app/api/v1`
**Envelope**: every response is `{ success: boolean, data?: any, meta?: any, error?: { code, message } }`.
**Auth**: JWT Bearer. Login/Register return `data.token` (NOT `access_token`) and `data.user`. Token is stored in `localStorage` under `token` (existing pattern — keep it).

## Shared client (ALREADY IMPLEMENTED — import it, do not reimplement)

```js
import { apiGet, apiPost, apiPatch, apiDelete, ApiError, clearAuth } from '../config/api';
```

- `apiGet(path)` → returns `payload.data`. Throws `ApiError` with Arabic `.message` on failure.
- `apiError.status`: 0 = network, 401 = unauthenticated (client auto-clears token + redirects to /login), 403, 404, 400, 500.
- Paths passed to the client are relative to `/api/v1` WITHOUT the prefix: e.g. `apiGet('/products')`.
- **Never** call raw `fetch()` in pages. **Never** hardcode the backend origin.
- States every page must handle: `loading` (spinner/skeleton), `error` (show `err.message` — ApiError already carries Arabic messages; for `ApiError` with status 0 show its message), empty data (friendly empty state). Do NOT show mock/fallback data when the API fails or returns empty.

## Endpoint map (verified against the deployed backend)

### Auth
| Call | Endpoint | Body / notes |
|---|---|---|
| Login | `POST /auth/login` | `{email, password}` → `{user, token}`. user: `{id, email, firstName, lastName, phone, role}` |
| Register | `POST /auth/register` | `{email, password, firstName, lastName, phone}` → `{user, token}` |
| Me | `GET /auth/me` | → user object (safe DTO, no passwordHash) |
| Logout | `POST /auth/logout` | optional; always also `clearAuth()` locally |

### Catalog (public reads, still send token if present)
| Call | Endpoint | Notes |
|---|---|---|
| Categories | `GET /categories` | → array `{id, name, nameAr, slug, icon, imageUrl, isActive, sortOrder}` |
| Products | `GET /products` | → array; query `?page=&limit=&categoryId=&search=` supported. Fields: `id, sku, name, nameAr, slug, basePrice, salePrice, stockQuantity, unit, imageUrl, categoryId, isActive` |
| Product details | `GET /products/:id/details` | full product |
| Product stock | `GET /products/:id/stock` | `{...quantity fields}` |
| Search | `GET /products/search?q=...` | |

### Customer
| Call | Endpoint | Notes |
|---|---|---|
| My orders | `GET /orders` | → `{data: Order[], meta:{page,limit,total,totalPages}}`. Order: `{id, orderNumber, status, total, subtotal, deliveryFee, paymentMethod, createdAt, items:[...]}` |
| Cancel order | `PATCH /orders/:id/cancel` | |
| Tracking | `GET /orders/:id/tracking` | |
| Payment methods | `GET /orders/payment-methods` | `{methods:[{code:'cash',name,isActive}]}` |
| Addresses | `GET /addresses` / `POST /addresses` | address: `{id, label, city, area, street, building, phone, isDefault}` shape — send what UI collects |
| Create order | `POST /orders` | `{addressId, paymentMethod:'cash', items:[{productId, quantity}], notes?}` → created Order |

### Admin (require admin role)
| Call | Endpoint | Notes |
|---|---|---|
| Dashboard stats | `GET /admin/dashboard/stats` | `{totalOrders,totalRevenue,totalProducts,totalCategories,totalCustomers,pendingOrders,preparingOrders,outForDelivery,deliveredOrders,cancelledOrders,recentOrders:[...]}` |
| Orders | `GET /admin/orders` | array of orders (with `user` and `items`) |
| Update status | `PATCH /admin/orders/:id/status` | `{status}` — statuses: `GET /orders/statuses` → `['pending','confirmed','processing','shipped','delivered','cancelled','returned']` |
| Customers | `GET /admin/customers` | array of users |
| Inventory | `GET /admin/inventory` | `{data:[{productId, sku, productName, quantity, availableQuantity, reorderLevel, warehouseId, warehouseName}]}` |
| Bulk stock update | `POST /admin/products/bulk-stock-update` | `{updates:[{productId, quantity?, adjustment?}]}` |
| Bulk price update | `POST /admin/products/bulk-price-update` | exists — same style |

### Warehouses (DEMO contract — READ ONLY)
| Call | Endpoint | Response shape |
|---|---|---|
| List | `GET /warehouses` | `{available:false, demo:true, multiWarehouse:true, warehouses:[{id, code, name, location, isActive, createdAt, updatedAt}], reason}` |
| Detail | `GET /warehouses/:id` | `{available, demo, warehouse:{...}, reason}` |
| Stock | `GET /warehouses/:id/stock` | `{available, demo, warehouseId, items:[{id, productId, sku, productName, warehouseId, quantity, reservedQuantity, availableQuantity, reorderLevel, location}], reason}` |

- IDs must come from the list response — never invent them.
- **UI MUST show a visible DEMO banner** (e.g. "بيانات تجريبية — ليست بيانات Skey حقيقية") whenever `demo === true`. Never hide `available:false`.
- When `demo === false && available === false` → show `reason` in the empty state.

### Shipping companies (DEMO contract — READ ONLY)
| Call | Endpoint | Response shape |
|---|---|---|
| List | `GET /shipping/companies` | `{available:false, demo:true, companies:[{id, code, name, nameAr, phone, isActive, createdAt, updatedAt}], reason}` |
| Detail | `GET /shipping/companies/:id` | `{available, demo, company:{...}, reason}` |

Same DEMO banner rule as warehouses. There is NO create/update/delete for shipping companies.

## MISSING APIs (do NOT invent; show explicit "غير متوفر حاليًا" state)

- `/ai/*` — AI models/stats/train, similar products, frequently-bought
- `/delivery/drivers`, `/delivery/stats`
- `/admin/sales-chart`, `/admin/top-products`, `/admin/user-analytics`, `/admin/recent-activity`
- Warehouse stock single PUT (`/warehouse/inventory/:productId/:warehouseId`) — use bulk-stock-update instead where a write is genuinely needed; otherwise read-only
- Customer edit (`PATCH /admin/customers/:id`) — customers list is read-only

For pages whose entire data source is a missing API (Admin AI, Delivery drivers tab, Analytics charts), keep the page but replace the content area with a clear unavailable state — do NOT delete the page/route, do NOT fabricate data.
