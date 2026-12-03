-- Accounts are pending until their onboarding profile is successfully saved.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS registration_status VARCHAR(24) NOT NULL DEFAULT 'pending_onboarding';

ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_registration_status_check;

ALTER TABLE users
  ADD CONSTRAINT users_registration_status_check
  CHECK (registration_status IN ('pending_onboarding', 'pending_professional_review', 'registered', 'rejected'));

-- Preserve accounts that already have a completed profile.
UPDATE users u
SET registration_status = CASE
  WHEN EXISTS (
    SELECT 1 FROM user_profiles p
    WHERE p.user_id = u.id AND p.completed_at IS NOT NULL
  ) THEN 'registered'
  ELSE 'pending_onboarding'
END
WHERE u.registration_status = 'pending_onboarding';

CREATE INDEX IF NOT EXISTS users_registration_status_idx
  ON users(registration_status);
