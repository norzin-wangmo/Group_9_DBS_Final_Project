# Normalization — EasyBuy (`easybuy_dbs`)

Database: **PostgreSQL** `easybuy_dbs`  
Schema: `prisma/schema.prisma`

## 1NF (First normal form)

- Each column holds a **single atomic value** (no repeating groups of categories in one product row — categories are in `categories`).
- Each row is uniquely identified by a **primary key** (`id` on every table).
- No duplicate rows for the same fact (e.g. `wishlist_items` uses `@@unique([userId, productId])`).

## 2NF (Second normal form)

- All non-key attributes depend on the **whole** primary key.
- Composite keys are avoided where possible; junction tables (`wishlist_items`) use surrogate `id` plus unique constraint on the pair `(userId, productId)`.
- Product details (`name`, `price`, …) depend only on `products.id`, not on category name stored redundantly — `categoryId` is a foreign key to `categories`.

## 3NF (Third normal form)

- No **transitive dependencies**: non-key columns do not depend on other non-key columns.
- Seller name is not stored on `products`; only `sellerId` → `users`.
- Category name/slug live in `categories`, not duplicated on every product.
- Payment verification admin is `verifiedById` → `users`, not a free-text admin name on `payments`.

## Denormalization choices (documented)

| Field | Why kept |
|-------|----------|
| `products.imageUrl` | Legacy single image; `product_images` is the normalized multi-image table |
| `orders.totalAmount` | Snapshot at order time (price on product may change later) |

## Referential integrity

Foreign keys use `onDelete: Cascade` or `SetNull` as appropriate so orphan rows are not left when a user or product is removed.
