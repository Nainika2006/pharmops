# PharmaOps API Documentation

## Base URL
```
http://localhost:8000/api/v1
```

## Authentication

### POST /auth/login
Login and receive JWT token.
```json
// Request
{ "username": "admin", "password": "admin123" }
// Response 200
{ "access_token": "eyJ...", "token_type": "bearer", "user": { "id": "uuid", "role": "admin", "full_name": "Dr. Sarah Chen" } }
```

### POST /auth/refresh
Refresh JWT token. Header: `Authorization: Bearer <token>`

---

## Inventory

### GET /inventory?store_id=&category=&status=low_stock
List inventory items with filters.

### POST /inventory
Add new inventory item.
```json
{ "product_id": "uuid", "store_id": "uuid", "batch_number": "BATCH-0001", "quantity": 100, "reorder_level": 20, "expiry_date": "2025-12-31", "cost_price": 5.00, "selling_price": 9.99 }
```

### PUT /inventory/{id}
Update inventory item.

### DELETE /inventory/{id}
Delete inventory item.

### GET /inventory/low-stock
Get all items below reorder level.

### GET /inventory/expiring?days=30
Get items expiring within N days.

---

## Products

### GET /products?search=&category=
List products with search/filter.

### POST /products
```json
{ "sku": "SKU-00056", "name": "New Drug 100mg", "generic_name": "Generic", "category": "Analgesics", "manufacturer": "PharmaCorp", "unit_price": 12.99, "requires_prescription": false }
```

### PUT /products/{id}
### DELETE /products/{id}

---

## Stock Transfers

### POST /transfers
```json
{ "from_store_id": "uuid", "to_store_id": "uuid", "product_id": "uuid", "quantity": 50 }
// Response: { "id": "uuid", "status": "pending", ... }
```

### PUT /transfers/{id}/status
```json
{ "status": "completed" }
```

### GET /transfers?store_id=&status=

---

## Sales / Billing

### POST /sales
```json
{
  "store_id": "uuid",
  "items": [{ "product_id": "uuid", "quantity": 2 }],
  "payment_method": "cash",
  "customer_name": "John Doe",
  "discount": 0
}
// Response: { "id": "uuid", "invoice_number": "INV-000001", "total": 25.98, ... }
```

### GET /sales?store_id=&date_from=&date_to=
### GET /sales/{id}

---

## Reports

### GET /reports/sales-summary?period=daily|weekly|monthly&days=30
### GET /reports/top-products?limit=10
### GET /reports/store-performance
### GET /reports/compliance

---

## AI Services

### POST /ai/forecast
```json
{ "product_id": "uuid" }
// Response
{ "product_name": "Paracetamol 500mg", "historical": [...], "predicted": [...], "confidence": 0.87, "recommendation": "Increase stock by 30 units" }
```

### GET /ai/anomaly-detection
```json
// Response
[{ "id": "uuid", "type": "unusual_transaction", "severity": "high", "description": "...", "status": "pending_review" }]
```

### PUT /ai/anomalies/{id}
```json
{ "status": "approved" }
```

### POST /ai/query
```json
{ "query": "show low stock items" }
// Response
{ "sql_generated": "SELECT ...", "results": [...], "explanation": "Found 15 items below reorder level" }
```

---

## Alerts

### GET /alerts?unread_only=true
### PUT /alerts/{id}/read

---

## Audit Logs

### GET /audit-logs?user_id=&action=&date_from=&date_to=

---

## Common Response Codes
| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden (role) |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Server Error |
