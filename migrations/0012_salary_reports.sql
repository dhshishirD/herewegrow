-- Anonymous salary reports sent from /top-companies-salary-bangladesh.
-- Apply once after 0011: Cloudflare → D1 → herewegrow → Console, one statement at a time.
-- Nothing here is shown on the site. Rows stay 'pending' until someone reviews them.

CREATE TABLE IF NOT EXISTS salary_reports (
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  stage TEXT NOT NULL CHECK (stage IN ('training', 'confirmed', 'current')),
  monthly_tk INTEGER NOT NULL,
  years REAL,
  proof_url TEXT,
  vid TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected'))
);

CREATE INDEX IF NOT EXISTS salary_reports_status ON salary_reports (status, created_at);
