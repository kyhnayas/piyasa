-- Migration 002: Add salary_year column to ec_professions (non-destructive)
-- Safe additive migration for piyasa-db (Cloudflare D1)
ALTER TABLE ec_professions ADD COLUMN salary_year INTEGER DEFAULT 2026;
UPDATE ec_professions SET salary_year = 2026 WHERE salary_year IS NULL;
