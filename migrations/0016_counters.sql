-- Lightweight atomic counters for free CV downloads, page/post views, and CV builder makers/exports.
CREATE TABLE IF NOT EXISTS counters (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
