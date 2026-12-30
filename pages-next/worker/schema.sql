CREATE TABLE IF NOT EXISTS home_saves (
  owner_id TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL CHECK(revision >= 1),
  state_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS bridge_control (
 id INTEGER PRIMARY KEY CHECK(id=1),
 active INTEGER NOT NULL DEFAULT 0 CHECK(active IN (0,1)),
 snapshot_sha256 TEXT,
 snapshot_revision INTEGER
);
INSERT OR IGNORE INTO bridge_control(id) VALUES(1);
CREATE TABLE IF NOT EXISTS pairing_codes (
 hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL, used_at INTEGER
);
CREATE TABLE IF NOT EXISTS paired_devices (
 id TEXT PRIMARY KEY, public_jwk TEXT NOT NULL, label TEXT NOT NULL,
 created_at INTEGER NOT NULL, last_seen INTEGER NOT NULL,
 expires_at INTEGER NOT NULL, revoked_at INTEGER
);
CREATE TABLE IF NOT EXISTS device_challenges (
 hash TEXT PRIMARY KEY, device_id TEXT NOT NULL, expires_at INTEGER NOT NULL,
 used_at INTEGER, FOREIGN KEY(device_id) REFERENCES paired_devices(id)
);
CREATE TABLE IF NOT EXISTS browser_sessions (
 hash TEXT PRIMARY KEY, device_id TEXT NOT NULL, expires_at INTEGER NOT NULL,
 revoked_at INTEGER, FOREIGN KEY(device_id) REFERENCES paired_devices(id)
);
CREATE INDEX IF NOT EXISTS sessions_device ON browser_sessions(device_id);
CREATE TABLE IF NOT EXISTS private_assets (
 name TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes BLOB NOT NULL,
 sha256 TEXT NOT NULL
);
