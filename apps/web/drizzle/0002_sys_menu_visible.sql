DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'admin_dict'
  ) THEN
    UPDATE "admin_dict"
    SET "type" = 'sys_menu_visible'
    WHERE "type" = 'menu_visible';
  END IF;
END $$;
