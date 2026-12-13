-- 0015_circular_seo_logos.sql
-- Adds real company logo support and long-form editorial SEO fields (overview, selection process, CV tips, custom FAQs).

ALTER TABLE circulars ADD COLUMN logo_url TEXT NOT NULL DEFAULT '';
ALTER TABLE circulars ADD COLUMN overview TEXT NOT NULL DEFAULT '';
ALTER TABLE circulars ADD COLUMN selection_process TEXT NOT NULL DEFAULT '';
ALTER TABLE circulars ADD COLUMN cv_tips TEXT NOT NULL DEFAULT '';
ALTER TABLE circulars ADD COLUMN faqs_json TEXT NOT NULL DEFAULT '[]';
