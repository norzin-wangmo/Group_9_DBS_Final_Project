-- EasyBuy DBS module — PostgreSQL setup (run as superuser or your DB role)
-- This project uses PostgreSQL ONLY. Apply schema via Prisma migrations in ../prisma/migrations/

CREATE DATABASE easybuy_dbs
  WITH ENCODING 'UTF8'
       LC_COLLATE = 'en_US.UTF-8'
       LC_CTYPE = 'en_US.UTF-8'
       TEMPLATE template0;

-- Connect: \c easybuy_dbs
-- Then from project root: npx prisma migrate deploy && npm run db:seed

-- Verify tables after migrate + seed:
-- SELECT table_name FROM information_schema.tables
--   WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
--   ORDER BY table_name;
