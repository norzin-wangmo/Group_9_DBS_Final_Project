# EasyBuy — Example SQL Queries (DBS module)

Run these against PostgreSQL database **`easybuy_dbs`** (not the WEB app database `easybuy`).

```bash
psql easybuy_dbs
# or: npm run db:studio
```

After `npm run db:seed`, sample user IDs are usually `1` (admin), `2` (seller), `3` (buyer) — confirm with `SELECT id, email FROM users;`.

---

## 1. List all products with seller and category

```sql
SELECT
  p.id,
  p.name,
  p.price,
  p.stock,
  u.name AS seller_name,
  c.name AS category_name
FROM products p
JOIN users u ON p."sellerId" = u.id
LEFT JOIN categories c ON p."categoryId" = c.id
ORDER BY p."createdAt" DESC;
```

---

## 2. Products pending admin approval

```sql
SELECT
  ur.id AS request_id,
  ur.status,
  p.name AS product_name,
  p.price,
  seller.name AS seller_name,
  seller.email AS seller_email,
  ur."createdAt" AS submitted_at
FROM upload_requests ur
JOIN products p ON ur."productId" = p.id
JOIN users seller ON ur."userId" = seller.id
WHERE ur.status = 'PENDING'
ORDER BY ur."createdAt" ASC;
```

---

## 3. Upload requests with payment and review status

```sql
SELECT
  ur.id,
  p.name AS product,
  ur.status AS request_status,
  pay.amount,
  pay.status AS payment_status,
  ar.decision AS admin_decision,
  admin_user.name AS reviewed_by
FROM upload_requests ur
JOIN products p ON ur."productId" = p.id
LEFT JOIN payments pay ON pay."uploadRequestId" = ur.id
LEFT JOIN admin_reviews ar ON ar."uploadRequestId" = ur.id
LEFT JOIN users admin_user ON ar."adminId" = admin_user.id
ORDER BY ur."createdAt" DESC;
```

---

## 4. Unread notifications per user

```sql
SELECT
  u.id,
  u.name,
  u.email,
  COUNT(n.id) AS unread_count
FROM users u
LEFT JOIN notifications n
  ON n."userId" = u.id AND n."isRead" = false
GROUP BY u.id, u.name, u.email
HAVING COUNT(n.id) > 0
ORDER BY unread_count DESC;
```

---

## 5. Conversation between two users (chat history)

```sql
-- Example: seller id 2, buyer id 3
SELECT
  m.id,
  m.content,
  m."isRead",
  sender.name AS sender_name,
  receiver.name AS receiver_name,
  m."createdAt"
FROM messages m
JOIN users sender ON m."senderId" = sender.id
JOIN users receiver ON m."receiverId" = receiver.id
WHERE (m."senderId" = 2 AND m."receiverId" = 3)
   OR (m."senderId" = 3 AND m."receiverId" = 2)
ORDER BY m."createdAt" ASC;
```

---

## 6. Total listing fees collected (completed payments)

```sql
SELECT
  COUNT(*) AS payment_count,
  SUM(amount) AS total_amount
FROM payments
WHERE status = 'COMPLETED';
```

---

## 7. Products with multiple images (primary first)

```sql
SELECT
  p.id AS product_id,
  p.name,
  pi.url,
  pi."isPrimary",
  pi."sortOrder"
FROM products p
JOIN product_images pi ON pi."productId" = p.id
ORDER BY p.id, pi."isPrimary" DESC, pi."sortOrder" ASC;
```

---

## 8. Admin activity: reviews in the last 7 days

```sql
SELECT
  ar.id,
  ar.decision,
  ar.reason,
  admin.name AS admin_name,
  p.name AS product_name,
  ar."createdAt"
FROM admin_reviews ar
JOIN users admin ON ar."adminId" = admin.id
JOIN upload_requests ur ON ar."uploadRequestId" = ur.id
JOIN products p ON ur."productId" = p.id
WHERE ar."createdAt" >= NOW() - INTERVAL '7 days'
ORDER BY ar."createdAt" DESC;
```

---

## 9. Sellers with most listed products

```sql
SELECT
  u.id,
  u.name,
  COUNT(p.id) AS product_count
FROM users u
JOIN products p ON p."sellerId" = u.id
GROUP BY u.id, u.name
ORDER BY product_count DESC
LIMIT 10;
```

---

## 10. Constraint check — duplicate upload request per product (should return 0 rows)

```sql
SELECT "productId", COUNT(*) AS cnt
FROM upload_requests
GROUP BY "productId"
HAVING COUNT(*) > 1;
```

---

## 11. User wishlist with product details

```sql
SELECT
  u.name AS user_name,
  p.name AS product_name,
  p.price,
  w."createdAt" AS saved_at
FROM wishlist_items w
JOIN users u ON w."userId" = u.id
JOIN products p ON w."productId" = p.id
WHERE u.id = 3
ORDER BY w."createdAt" DESC;
```

---

## 12. Orders: who bought which product

```sql
SELECT
  o.id AS order_id,
  buyer.name AS buyer_name,
  p.name AS product_name,
  o.quantity,
  o."totalAmount",
  o.status,
  o."createdAt"
FROM orders o
JOIN users buyer ON o."buyerId" = buyer.id
JOIN products p ON o."productId" = p.id
ORDER BY o."createdAt" DESC;
```

---

## 13. Messages about a product

```sql
SELECT
  m.content,
  sender.name AS sender,
  receiver.name AS receiver,
  p.name AS product_name,
  m."createdAt"
FROM messages m
JOIN users sender ON m."senderId" = sender.id
JOIN users receiver ON m."receiverId" = receiver.id
LEFT JOIN products p ON m."productId" = p.id
WHERE m."productId" = 2
ORDER BY m."createdAt" ASC;
```

---

## Schema source

Migrations: `prisma/migrations/`  
Model: `prisma/schema.prisma`  
Database name: **`easybuy_dbs`**
