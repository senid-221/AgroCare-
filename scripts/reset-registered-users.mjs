// One-time production cleanup; remove this script after successful execution.\nimport dotenv from 'dotenv';
import { Pool } from 'pg';
import { randomBytes } from 'node:crypto';

dotenv.config({ path: ['.env.local', '.env'] });

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  connectionTimeoutMillis: 15000,
  ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
});

const client = await pool.connect();
try {
  await client.query('BEGIN');

  const before = await client.query('SELECT COUNT(*)::int AS count FROM users');
  const caseCounts = await client.query(`
    SELECT
      (SELECT COUNT(*)::int FROM field_cases) AS field_cases,
      (SELECT COUNT(*)::int FROM animal_cases) AS animal_cases,
      (SELECT COUNT(*)::int FROM yield_advice_requests) AS yield_requests
  `);

  // User profiles and professional applications are registration data, not case history.
  const profiles = await client.query('DELETE FROM user_profiles');
  const applications = await client.query('DELETE FROM agrovet_applications');

  // Preserve case/advice history. Accounts attached to retained records are converted
  // into non-login anonymized placeholders because those records have RESTRICT FKs.
  const preserved = await client.query(`
    UPDATE users u
    SET full_name = 'Deleted user',
        identifier = 'deleted-' || u.id::text || '@invalid.agrocare',
        password_hash = $1,
        district = 'Unknown',
        is_active = FALSE,
        registration_status = 'rejected',
        last_login_at = NULL
    WHERE EXISTS (SELECT 1 FROM field_cases c WHERE c.user_id = u.id)
       OR EXISTS (SELECT 1 FROM animal_cases c WHERE c.user_id = u.id)
       OR EXISTS (SELECT 1 FROM yield_advice_requests c WHERE c.user_id = u.id)
    RETURNING id
  `, [randomBytes(48).toString('hex')]);

  const deleted = await client.query(`
    DELETE FROM users u
    WHERE NOT EXISTS (SELECT 1 FROM field_cases c WHERE c.user_id = u.id)
      AND NOT EXISTS (SELECT 1 FROM animal_cases c WHERE c.user_id = u.id)
      AND NOT EXISTS (SELECT 1 FROM yield_advice_requests c WHERE c.user_id = u.id)
    RETURNING id
  `);

  const remaining = await client.query('SELECT COUNT(*)::int AS count FROM users');
  const verify = await client.query(`
    SELECT
      (SELECT COUNT(*)::int FROM field_cases) AS field_cases,
      (SELECT COUNT(*)::int FROM animal_cases) AS animal_cases,
      (SELECT COUNT(*)::int FROM yield_advice_requests) AS yield_requests,
      (SELECT COUNT(*)::int FROM user_profiles) AS profiles,
      (SELECT COUNT(*)::int FROM agrovet_applications) AS professional_applications
  `);

  const beforeCases = caseCounts.rows[0];
  const afterCases = verify.rows[0];
  if (
    beforeCases.field_cases !== afterCases.field_cases ||
    beforeCases.animal_cases !== afterCases.animal_cases ||
    beforeCases.yield_requests !== afterCases.yield_requests ||
    afterCases.profiles !== 0 ||
    afterCases.professional_applications !== 0
  ) {
    throw new Error('Safety verification failed; transaction rolled back.');
  }

  await client.query('COMMIT');
  console.log(JSON.stringify({
    status: 'USER_RESET_COMPLETE',
    users_before: before.rows[0].count,
    accounts_deleted: deleted.rowCount,
    case_linked_accounts_anonymized_and_disabled: preserved.rowCount,
    remaining_non_login_placeholders: remaining.rows[0].count,
    registration_profiles_deleted: profiles.rowCount,
    professional_applications_deleted: applications.rowCount,
    preserved_case_records: afterCases,
    admin_login: 'Not modified; Admin is managed separately from the users table.',
  }, null, 2));
} catch (error) {
  await client.query('ROLLBACK');
  console.error('USER_RESET_FAILED; transaction rolled back:', error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
