-- Sector-based job alert subscriptions for /job-circular-bangladesh and /jobs/*.
-- Apply once: npx wrangler d1 migrations apply herewegrow --remote

CREATE TABLE IF NOT EXISTS job_subscribers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  phone TEXT,
  sector TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  unsubscribe_token TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (email, sector)
);

CREATE INDEX IF NOT EXISTS job_subscribers_sector_status ON job_subscribers(sector, status);
CREATE INDEX IF NOT EXISTS job_subscribers_email ON job_subscribers(email);
