import { queryCloudD1, executeCloudD1 } from '@/lib/cloud-d1';

let schemaVerified = false;

/**
 * Ensures ec_professions has updated_at and salary_year columns in Cloudflare D1.
 * Additive and idempotent; caches completion per process lifetime.
 */
export async function ensureProfessionSchemaColumns(): Promise<void> {
  if (schemaVerified) return;

  try {
    const columns = await queryCloudD1<{ name: string }>(
      'PRAGMA table_info(ec_professions)'
    );

    if (!columns || columns.length === 0) {
      return;
    }

    const colNames = new Set(columns.map((c) => c.name));

    if (!colNames.has('updated_at')) {
      await executeCloudD1('ALTER TABLE ec_professions ADD COLUMN updated_at TEXT');
      await executeCloudD1(
        "UPDATE ec_professions SET updated_at = datetime('now') WHERE updated_at IS NULL"
      );
    }

    if (!colNames.has('salary_year')) {
      await executeCloudD1(
        'ALTER TABLE ec_professions ADD COLUMN salary_year INTEGER DEFAULT 2026'
      );
      await executeCloudD1(
        'UPDATE ec_professions SET salary_year = 2026 WHERE salary_year IS NULL'
      );
    }

    if (!colNames.has('content_json')) {
      await executeCloudD1('ALTER TABLE ec_professions ADD COLUMN content_json TEXT');
    }

    schemaVerified = true;
  } catch (err) {
    console.error('ensureProfessionSchemaColumns error:', err);
  }
}
