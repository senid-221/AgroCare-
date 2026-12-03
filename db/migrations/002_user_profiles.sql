-- AgroCare farmer/livestock keeper onboarding profile.
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('farmer', 'umworozi')),
  district VARCHAR(80) NOT NULL,
  district_code VARCHAR(24) NOT NULL,
  sector VARCHAR(100) NOT NULL,
  sector_code VARCHAR(24) NOT NULL,
  cell VARCHAR(100) NOT NULL,
  cell_code VARCHAR(24) NOT NULL,
  village VARCHAR(100) NOT NULL,
  village_code VARCHAR(24) NOT NULL,
  activity_started_year SMALLINT NOT NULL CHECK (activity_started_year BETWEEN 1900 AND 2100),
  modern_practices BOOLEAN NOT NULL,
  modern_practices_reason TEXT,
  challenges JSONB NOT NULL DEFAULT '[]'::jsonb,
  other_challenge TEXT,
  inputs_accessible BOOLEAN NOT NULL,
  inputs_access_reason TEXT,
  wants_agrocare BOOLEAN NOT NULL,
  wants_agrocare_reason TEXT,
  agrocare_knowledge JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS user_profiles_district_role_idx ON user_profiles(district, role);
CREATE INDEX IF NOT EXISTS user_profiles_location_codes_idx ON user_profiles(district_code, sector_code, cell_code, village_code);
DROP TRIGGER IF EXISTS user_profiles_set_updated_at ON user_profiles;
CREATE TRIGGER user_profiles_set_updated_at BEFORE UPDATE ON user_profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
