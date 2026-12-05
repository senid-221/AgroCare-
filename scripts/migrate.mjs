import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';

// Next.js reads .env.local, so the migration runners have to look there first.
dotenv.config({ path: ['.env.local', '.env'] });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is missing. Add it to .env.local or your environment.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 10000,
  ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
});

try {
  for (const file of [
    '001_initial_schema.sql',
    '002_user_profiles.sql',
    '003_registration_onboarding_gate.sql',
    '004_rwanda_locations.sql',
    '005_agrovet_professional_access.sql',
    '006_research_center.sql',
    '007_completed_research_outputs.sql',
    '008_seed_completed_disease_research.sql',
    '009_disease_library.sql',
  ]) {
    const sql = await readFile(new URL('../db/migrations/' + file, import.meta.url), 'utf8');
    await pool.query(sql);
    console.log('AgroCare database migration applied:', file);
  }
} catch (error) {
  console.error('AgroCare database migration failed:', error);
  process.exitCode = 1;
} finally {
  await pool.end();
}

// Production migrations are orchestrated by .github/workflows/database-migrate.yml.
