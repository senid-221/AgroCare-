-- AgroCare initial Neon PostgreSQL schema.
-- Apply with: npm run db:migrate (or run this SQL in the Neon SQL Editor).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  identifier VARCHAR(190) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('farmer', 'agronome', 'umworozi')),
  district VARCHAR(80) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS users_role_district_idx ON users(role, district);

CREATE TABLE IF NOT EXISTS field_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  client_case_id VARCHAR(80) NOT NULL,
  crop_id VARCHAR(40) NOT NULL,
  district VARCHAR(80) NOT NULL,
  sector VARCHAR(80) NOT NULL DEFAULT '',
  farmer_name VARCHAR(120) NOT NULL,
  farmer_phone VARCHAR(30),
  area_ares NUMERIC(12,2) NOT NULL CHECK (area_ares > 0),
  symptom_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  diagnosis JSONB NOT NULL,
  case_status VARCHAR(30) NOT NULL DEFAULT 'pending_agronome'
    CHECK (case_status IN ('pending_agronome', 'verified', 'escalated_rab')),
  agronome_notes TEXT,
  agronome_name VARCHAR(120),
  image_url TEXT,
  ussd_payload TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Also upgrades databases created by an earlier development version of this migration.
ALTER TABLE field_cases ADD COLUMN IF NOT EXISTS client_case_id VARCHAR(80);
UPDATE field_cases SET client_case_id = 'legacy-' || id::text WHERE client_case_id IS NULL;
ALTER TABLE field_cases ALTER COLUMN client_case_id SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS field_cases_user_client_case_idx
  ON field_cases(user_id, client_case_id);

CREATE INDEX IF NOT EXISTS field_cases_created_at_idx ON field_cases(created_at DESC);
CREATE INDEX IF NOT EXISTS field_cases_district_status_idx ON field_cases(district, case_status);
CREATE INDEX IF NOT EXISTS field_cases_user_idx ON field_cases(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS animal_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  species VARCHAR(80) NOT NULL,
  age VARCHAR(80),
  district VARCHAR(80) NOT NULL,
  duration VARCHAR(100),
  symptoms JSONB NOT NULL DEFAULT '[]'::jsonb,
  assessment JSONB NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS animal_cases_user_idx ON animal_cases(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS yield_advice_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  crop_id VARCHAR(40) NOT NULL,
  district VARCHAR(80) NOT NULL,
  area_ares NUMERIC(12,2) NOT NULL CHECK (area_ares > 0),
  soil_type VARCHAR(80) NOT NULL,
  season VARCHAR(80) NOT NULL,
  language VARCHAR(2) NOT NULL CHECK (language IN ('rw', 'en', 'fr')),
  tips JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS yield_advice_user_idx ON yield_advice_requests(user_id, created_at DESC);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_set_updated_at ON users;
CREATE TRIGGER users_set_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS field_cases_set_updated_at ON field_cases;
CREATE TRIGGER field_cases_set_updated_at BEFORE UPDATE ON field_cases
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
