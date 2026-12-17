-- One-time backfill of counters from historical events and saved CVs.
INSERT INTO counters (k, n, updated_at)
SELECT 'view:' || path, COUNT(*), strftime('%s','now') * 1000
FROM events
WHERE type = 'pageview' AND (path LIKE '/blog/%' OR path LIKE '/jobs/%' OR path LIKE '/careers/%' OR path IN ('/free-cv-template', '/builder', '/jobs', '/careers', '/job-circular-bangladesh', '/tools/passport-size-photo-maker', '/tools/photo-signature-resizer', '/tools/professional-cv-photo'))
GROUP BY path
ON CONFLICT(k) DO UPDATE SET n = MAX(counters.n, excluded.n), updated_at = excluded.updated_at;

INSERT INTO counters (k, n, updated_at)
SELECT 'cv:makers',
  COALESCE((SELECT COUNT(DISTINCT vid) FROM events WHERE path = '/builder' AND vid IS NOT NULL), 0)
  + COALESCE((SELECT COUNT(*) FROM cvs), 0),
  strftime('%s','now') * 1000
ON CONFLICT(k) DO UPDATE SET n = MAX(counters.n, excluded.n), updated_at = excluded.updated_at;

INSERT INTO counters (k, n, updated_at)
SELECT 'cv:exports', COUNT(*), strftime('%s','now') * 1000
FROM events
WHERE type = 'event' AND name = 'cv_export'
ON CONFLICT(k) DO UPDATE SET n = MAX(counters.n, excluded.n), updated_at = excluded.updated_at;
