CREATE TABLE IF NOT EXISTS trial_events (
 owner_id TEXT NOT NULL,
 trial_id TEXT NOT NULL CHECK (trial_id IN ('trial-a','trial-b')),
 event_id TEXT NOT NULL,
 event_type TEXT NOT NULL CHECK (event_type IN ('task_completed','sincere_praise')),
 xp INTEGER NOT NULL CHECK (xp IN (10,40)),
 created_at TEXT NOT NULL,
 PRIMARY KEY (owner_id, trial_id, event_id),
 UNIQUE (owner_id, trial_id, event_type)
);
