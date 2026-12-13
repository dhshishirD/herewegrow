-- Phase 2 Job Circulars & Automated Radar tables.
-- Apply once: npx.cmd wrangler d1 migrations apply herewegrow --remote

CREATE TABLE IF NOT EXISTS circulars (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  employer TEXT NOT NULL,
  sector TEXT NOT NULL,
  vacancies TEXT NOT NULL DEFAULT 'Not stated in circular',
  salary_text TEXT NOT NULL DEFAULT 'Not stated in circular',
  education TEXT NOT NULL,
  experience TEXT NOT NULL DEFAULT 'Fresher / Experienced (see circular)',
  age_cutoff TEXT NOT NULL DEFAULT 'Not stated in circular',
  deadline TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'Bangladesh',
  official_url TEXT NOT NULL,
  apply_url TEXT NOT NULL,
  how_to_apply TEXT NOT NULL,
  skills_json TEXT NOT NULL DEFAULT '[]',
  documents_json TEXT NOT NULL DEFAULT '[]',
  cv_preset TEXT NOT NULL DEFAULT 'standard',
  status TEXT NOT NULL DEFAULT 'active',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  closed_at INTEGER
);

CREATE INDEX IF NOT EXISTS circulars_status_deadline ON circulars(status, deadline DESC);
CREATE INDEX IF NOT EXISTS circulars_sector_status ON circulars(sector, status);

CREATE TABLE IF NOT EXISTS job_radar_leads (
  id TEXT PRIMARY KEY,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  sector TEXT NOT NULL,
  link_url TEXT NOT NULL,
  link_title TEXT NOT NULL,
  link_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'new',
  discovered_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS job_radar_status_time ON job_radar_leads(status, discovered_at DESC);
