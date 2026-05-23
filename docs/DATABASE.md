# EasyBuy — PostgreSQL database (DBS module)

## Technology

| Item | Value |
|------|--------|
| **DBMS** | PostgreSQL only |
| **Database name** | `easybuy_dbs` |
| **Schema** | `public` |
| **ORM (tooling)** | Prisma — generates SQL migrations for PostgreSQL |
| **Not used** | MySQL, SQLite, MongoDB, Firebase, or in-memory stores |

All application data for this module lives in PostgreSQL. Prisma is only a migration and seed helper; the running database is standard PostgreSQL you can query with `psql` or any SQL client.

## Tables (12 entities)

| Table | Purpose |
|-------|---------|
| `users` | Buyers, sellers, admins |
| `password_reset_tokens` | Forgot-password flow |
| `categories` | Product categories |
| `products` | Marketplace listings |
| `product_images` | Multiple images per product |
| `messages` | Buyer–seller chat about a product |
| `notifications` | In-app alerts for users |
| `payments` | Listing fee (bank transfer proof) |
| `upload_requests` | Seller listing approval workflow |
| `admin_reviews` | Admin approve/reject decisions |
| `wishlist_items` | Saved products |
| `orders` | Purchase orders |

PostgreSQL **ENUM** types: `Role`, `NotificationType`, `PaymentStatus`, `ApprovalStatus`, `OrderStatus`.

## Integrity

- Primary keys: `SERIAL` / `id` on each table  
- Foreign keys: `ON DELETE CASCADE` or `SET NULL` as defined in `prisma/migrations/`  
- Unique constraints: e.g. `users.email`, `wishlist_items (userId, productId)`

## Full dataset (after seed)

Running `npm run db:seed` populates **every table** with realistic EasyBuy demo data:

- 9 users (1 admin + 8 CST students)  
- 6 categories  
- 60 products (10 per category)  
- 60 product images  
- 60 upload requests + matching payments  
- 59 admin reviews (all approved listings)  
- Messages, notifications, wishlist, orders, password reset sample  

## Setup

```bash
createdb easybuy_dbs
npm run db:migrate
npm run db:seed
```

See [../README.md](../README.md) and [../sql/postgresql-setup.sql](../sql/postgresql-setup.sql).
