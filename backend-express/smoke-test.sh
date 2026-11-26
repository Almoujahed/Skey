#!/bin/bash
# Local availability matrix for SKEY STORE API (:3001)
B=http://localhost:3001
CT="Content-Type: application/json"
OUT=availability.txt
: > $OUT

req() { # method path token body
  local m=$1 p=$2 t=$3 b=$4
  local args=(-s -m 8 -o /dev/null -w "%{http_code}" -X "$m" "$B$p" -H "$CT")
  [ -n "$t" ] && args+=(-H "Authorization: Bearer $t")
  [ -n "$b" ] && args+=(-d "$b")
  local code=$(curl "${args[@]}")
  echo "$m $p -> $code" >> $OUT
}

echo "== tokens =="
ADMIN=$(curl -s -m 8 -X POST $B/api/v1/auth/login -H "$CT" -d '{"email":"admin@skeystore.com","password":"admin123"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
SMOKE="smoke.$(date +%s)@example.com"
CUST=$(curl -s -m 8 -X POST $B/api/v1/auth/register -H "$CT" -d "{\"email\":\"$SMOKE\",\"password\":\"Test1234!\",\"firstName\":\"Smoke\",\"lastName\":\"Test\",\"phone\":\"+251900000001\"}" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

echo "== public (expect 200) =="
for p in /health / /api-docs.json /api/v1/products "/api/v1/products/search?q=test" /api/v1/categories /api/v1/categories/groceries /api/v1/product-categories /api/v1/offers /api/v1/offers/flash-sale /api/v1/brands; do
  req GET "$p" "" ""
done

echo "== no token (expect 401) =="
for p in /api/v1/auth/me /api/v1/orders /api/v1/cart /api/v1/wallet /api/v1/wallet/transactions /api/v1/addresses /api/v1/notifications /api/v1/warehouses /api/v1/shipping/companies /api/v1/admin/orders /api/v1/admin/customers /api/v1/admin/categories /api/v1/admin/inventory /api/v1/admin/dashboard/stats; do
  req GET "$p" "" ""
done
req PATCH /api/v1/notifications/read-all "" ""
req PATCH /api/v1/notifications/00000000-0000-0000-0000-000000000000/read "" ""
req PATCH /api/v1/orders/00000000-0000-0000-0000-000000000000/cancel "" ""
req POST /api/v1/admin/products/bulk-price-update "" "{}"
req POST /api/v1/admin/products/bulk-stock-update "" "{}"
req DELETE /api/v1/cart "" ""
req DELETE /api/v1/admin/orders/00000000-0000-0000-0000-000000000000 ""

echo "== invalid token (expect 401) =="
req GET /api/v1/orders "badtoken" ""
req GET /api/v1/admin/orders "badtoken" ""

echo "== customer token (expect 200 / 400 on bad body) =="
req GET /api/v1/orders "$CUST" ""
req GET /api/v1/cart "$CUST" ""
req GET /api/v1/wallet "$CUST" ""
req GET /api/v1/addresses "$CUST" ""
req GET /api/v1/notifications "$CUST" ""
req GET /api/v1/orders/statuses "$CUST" ""
req GET /api/v1/orders/payment-methods "$CUST" ""
req GET /api/v1/warehouses "$CUST" ""
req GET /api/v1/shipping/companies "$CUST" ""
req POST /api/v1/orders "$CUST" "{}"
req POST /api/v1/cart "$CUST" "{}"
req POST /api/v1/addresses "$CUST" "{}"
req GET /api/v1/orders/00000000-0000-0000-0000-000000000000 "$CUST" ""
req GET /api/v1/orders/00000000-0000-0000-0000-000000000000/tracking "$CUST" ""
req POST /api/v1/admin/products/bulk-price-update "$CUST" "{}"

echo "== admin token =="
req GET /api/v1/admin/orders "$ADMIN" ""
req GET /api/v1/admin/customers "$ADMIN" ""
req GET /api/v1/admin/categories "$ADMIN" ""
req GET /api/v1/admin/inventory "$ADMIN" ""
req GET /api/v1/admin/dashboard/stats "$ADMIN" ""
req POST /api/v1/admin/products/bulk-price-update "$ADMIN" "{}"
req POST /api/v1/admin/products/bulk-stock-update "$ADMIN" "{}"
req PATCH /api/v1/admin/orders/00000000-0000-0000-0000-000000000000/status "$ADMIN" "{}"
req GET /api/v1/auth/me "$ADMIN" ""

echo "== known-defect probe: POST reviews without token (route has no auth middleware) =="
req POST /api/v1/products/00000000-0000-0000-0000-000000000000/reviews "" "{}"

echo "== done =="
cat $OUT
