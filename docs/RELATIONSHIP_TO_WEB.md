# How the DBS repo relates to the WEB repo

## Separation (what your instructor asked for)

- **WEB module** (`Group_9_1SWE_WEB_Project_SS2026`): Next.js + Express API, team features, deployment demos.
- **DBS module** (`Group_9_DBS_Module_SS2026`): database design, ER diagram, normalization write-up, SQL queries, migrations.

Each module has:

1. Its **own Git repository**
2. Its **own PostgreSQL database** (`easybuy` vs `easybuy_dbs`)
3. Its **own Prisma migration history** (this repo does not share `prisma/migrations` with WEB)

## Same domain, different instances

Both databases model the **EasyBuy campus marketplace** (users, products, categories, messages, payments, approvals, wishlist, orders). That keeps your DBS work aligned with the product your group built, while still satisfying “DBS separately, not together.”

The WEB app **does not** connect to `easybuy_dbs`. It keeps using `easybuy` in `EasyBuy/Backend/.env`.

## If schemas drift

When the WEB team adds tables or columns, update **this** repo’s `prisma/schema.prisma` and run a new migration here so DBS docs and SQL stay accurate. You can copy the schema from `EasyBuy/Backend/prisma/schema.prisma` and migrate only in `easybuy_dbs`.

## What to submit for DBS

Submit **this repository** (or a ZIP of it), including:

- `docs/ER-DIAGRAM.md`
- `docs/NORMALIZATION.md`
- `docs/SQL-QUERIES.md`
- `prisma/schema.prisma` + `prisma/migrations/`
- Screenshots or exports from `npm run db:studio` if required

Do **not** submit only the WEB repo and point to `EasyBuy/Backend/docs/` — that mixes modules.
