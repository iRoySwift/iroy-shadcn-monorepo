DO $$
DECLARE
  system_role_id uuid;
  admin_role_id uuid;
BEGIN
  -- 1) Ensure role_status enum
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'role_status') THEN
    CREATE TYPE "role_status" AS ENUM ('active', 'disabled');
  END IF;

  -- 2) Ensure admin_roles table
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'admin_roles'
  ) THEN
    CREATE TABLE "admin_roles" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "name" varchar(255) NOT NULL,
      "key" varchar(255) NOT NULL UNIQUE,
      "scope" varchar(255),
      "order" integer DEFAULT 1 NOT NULL,
      "status" "role_status" DEFAULT 'active' NOT NULL,
      "is_system" boolean DEFAULT false NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL
    );
  END IF;

  -- 3) Seed system/default roles
  SELECT "id" INTO system_role_id FROM "admin_roles" WHERE "key" = 'system_admin' LIMIT 1;
  IF system_role_id IS NULL THEN
    INSERT INTO "admin_roles" ("id", "name", "key", "scope", "order", "status", "is_system")
    VALUES (gen_random_uuid(), '系统管理员', 'system_admin', '全部数据', 1, 'active', true)
    RETURNING "id" INTO system_role_id;
  END IF;

  SELECT "id" INTO admin_role_id FROM "admin_roles" WHERE "key" = 'admin' LIMIT 1;
  IF admin_role_id IS NULL THEN
    INSERT INTO "admin_roles" ("id", "name", "key", "scope", "order", "status", "is_system")
    VALUES (gen_random_uuid(), '普通管理员', 'admin', '本部门', 2, 'active', false)
    RETURNING "id" INTO admin_role_id;
  END IF;

  PERFORM 1 FROM "admin_roles" WHERE "key" = 'user';
  IF NOT FOUND THEN
    INSERT INTO "admin_roles" ("id", "name", "key", "scope", "order", "status", "is_system")
    VALUES (gen_random_uuid(), '普通用户', 'user', '本人', 3, 'active', false);
  END IF;

  -- 4) Add role_id to admin-users if missing and backfill
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'admin-users' AND column_name = 'role_id'
  ) THEN
    ALTER TABLE "admin-users" ADD COLUMN "role_id" uuid;

    UPDATE "admin-users"
    SET "role_id" = COALESCE(
      (SELECT "id" FROM "admin_roles" WHERE "key" = 'system_admin' LIMIT 1),
      system_role_id
    )
    WHERE "role" = 'system_admin';

    UPDATE "admin-users"
    SET "role_id" = COALESCE(
      (SELECT "id" FROM "admin_roles" WHERE "key" = 'admin' LIMIT 1),
      admin_role_id
    )
    WHERE "role" IS NULL OR "role" = 'admin';

    ALTER TABLE "admin-users" ALTER COLUMN "role_id" SET NOT NULL;
    ALTER TABLE "admin-users" ADD CONSTRAINT "admin-users_role_id_admin_roles_id_fk"
      FOREIGN KEY ("role_id") REFERENCES "admin_roles"("id") ON DELETE RESTRICT;
  END IF;

  -- 5) Drop legacy role column/enum if still present
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'admin-users' AND column_name = 'role'
  ) THEN
    ALTER TABLE "admin-users" DROP COLUMN "role";
  END IF;

  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'admin_role') THEN
    DROP TYPE IF EXISTS "admin_role";
  END IF;
END $$;
