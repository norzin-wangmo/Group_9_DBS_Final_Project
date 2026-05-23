# Group 9 — Database Systems (DBS) Module

**Separate repository** from the WEB project (`Group_9_1SWE_WEB_Project_SS2026`).

This repo owns the **DBS coursework database only**: design docs, SQL examples, Prisma schema, and migrations. It does **not** run the Express/Next.js application.

**Database technology: PostgreSQL only** (`easybuy_dbs`). No MySQL, SQLite, or MongoDB. See [docs/DATABASE.md](docs/DATABASE.md).

## Two physical databases

| Module | Repository | PostgreSQL database | Purpose |
|--------|------------|---------------------|---------|
| **WEB** (1SWE) | `Group_9_1SWE_WEB_Project_SS2026` | `easybuy` | Running EasyBuy API + frontend |
| **DBS** | `Group_9_DBS_Module_SS2026` (this repo) | `easybuy_dbs` | ER diagram, normalization, SQL labs, DBS submission |

Same **logical** campus marketplace model; **different** database instances so modules stay independent for marking.

## Quick start

```bash
cd Group_9_DBS_Module_SS2026
cp .env.example .env
# Edit DATABASE_URL — must end with /easybuy_dbs

npm install
npm run db:create
npx prisma migrate dev --name init
npm run db:seed
```

Open Prisma Studio (optional): `npm run db:studio`

After `npm run db:seed`, **every table is populated** (60 products, 60 images, 60 upload requests, 60 payments, 59 admin reviews, users, categories, messages, notifications, wishlist, orders, password-reset sample). Full counts are printed at the end of the seed.

### `DATABASE_URL` examples

Mac, no password (`whoami` = your username):

```env
DATABASE_URL="postgresql://YOUR_MAC_USERNAME@localhost:5432/easybuy_dbs?schema=public"
```

With password:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/easybuy_dbs?schema=public"
```

## Documentation (for submission)

| File | Content |
|------|---------|
| [docs/ER-DIAGRAM.md](docs/ER-DIAGRAM.md) | ER diagram (Mermaid) + relationship notes |
| [docs/NORMALIZATION.md](docs/NORMALIZATION.md) | 1NF / 2NF / 3NF explanation |
| [docs/SQL-QUERIES.md](docs/SQL-QUERIES.md) | Example queries against `easybuy_dbs` |
| [docs/RELATIONSHIP_TO_WEB.md](docs/RELATIONSHIP_TO_WEB.md) | How this repo relates to the WEB project |
| [docs/DATABASE.md](docs/DATABASE.md) | PostgreSQL-only stack + table list |
| [sql/postgresql-setup.sql](sql/postgresql-setup.sql) | `CREATE DATABASE easybuy_dbs` |
| [prisma/schema.prisma](prisma/schema.prisma) | Canonical schema (`provider = "postgresql"`) |

## npm scripts

| Script | Action |
|--------|--------|
| `npm run db:create` | `createdb easybuy_dbs` |
| `npm run db:migrate` | Apply migrations (dev) |
| `npm run db:deploy` | Apply migrations (production-style) |
| `npm run db:seed` | Insert demo rows for SQL practice |
| `npm run db:studio` | Prisma Studio GUI |
| `npm run db:reset` | Drop data + re-migrate + seed |

## Seed accounts (demo data)

| Email | Password | Role |
|-------|----------|------|
| admin@easybuy.com | Admin123! | ADMIN |
| 02250359.cst@rub.edu.bt | User123! | USER (seller) |
| 02220023.cst@rub.edu.bt | User123! | USER (buyer) |

## GitHub

Push this folder as its **own** remote repository (do not nest it inside the WEB repo):

```bash
git init
git add .
git commit -m "Add DBS module database and documentation"
git remote add origin <your-dbs-repo-url>
git push -u origin main
```
