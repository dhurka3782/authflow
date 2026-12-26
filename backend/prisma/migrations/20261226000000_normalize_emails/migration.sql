-- Emails are now trimmed and lowercased before lookup, so bring existing
-- rows in line. Accounts that would collide with another account (same
-- email differing only by case/spaces) are left untouched so this
-- migration can't fail; they need to be merged or renamed by hand.
UPDATE "users" AS u
SET "email" = lower(btrim(u."email"))
WHERE u."email" <> lower(btrim(u."email"))
  AND NOT EXISTS (
    SELECT 1 FROM "users" AS o
    WHERE o."id" <> u."id"
      AND lower(btrim(o."email")) = lower(btrim(u."email"))
  );
