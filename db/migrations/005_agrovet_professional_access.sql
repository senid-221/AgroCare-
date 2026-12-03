-- Separate, reviewed AgroVet professional applications and access control.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_registration_status_check;
ALTER TABLE users ADD CONSTRAINT users_registration_status_check
  CHECK (registration_status IN ('pending_onboarding', 'pending_professional_review', 'registered', 'rejected'));

CREATE TABLE IF NOT EXISTS agrovet_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  professional_type VARCHAR(20) NOT NULL CHECK (professional_type IN ('agronomist', 'veterinarian')),
  qualification VARCHAR(180) NOT NULL,
  institution VARCHAR(180) NOT NULL,
  registration_number VARCHAR(100),
  experience_years SMALLINT NOT NULL DEFAULT 0 CHECK (experience_years BETWEEN 0 AND 60),
  proof_file_name VARCHAR(180) NOT NULL,
  proof_mime_type VARCHAR(80) NOT NULL CHECK (proof_mime_type IN ('application/pdf', 'image/jpeg', 'image/png')),
  proof_file BYTEA NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  reviewer_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS agrovet_applications_status_created_idx
  ON agrovet_applications(status, created_at DESC);
CREATE INDEX IF NOT EXISTS agrovet_applications_type_status_idx
  ON agrovet_applications(professional_type, status);
DROP TRIGGER IF EXISTS agrovet_applications_set_updated_at ON agrovet_applications;
CREATE TRIGGER agrovet_applications_set_updated_at BEFORE UPDATE ON agrovet_applications
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
