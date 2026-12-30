-- This is a NEW migration on the existing Site D1, never edit the applied
-- 0000 migration. Do not execute until the owner authorizes migration.
CREATE TABLE IF NOT EXISTS home_migration_locks (
 owner_id TEXT PRIMARY KEY NOT NULL,
 revision INTEGER NOT NULL,
 locked_at INTEGER NOT NULL
);
