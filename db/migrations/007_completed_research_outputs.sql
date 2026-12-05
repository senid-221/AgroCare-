-- Records for completed AgroCare research studies and their evidence.
CREATE TABLE IF NOT EXISTS research_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  title VARCHAR(240) NOT NULL,
  study_location VARCHAR(220),
  lead_researcher VARCHAR(160),
  abstract TEXT NOT NULL,
  methodology TEXT NOT NULL,
  findings TEXT NOT NULL,
  conclusion TEXT NOT NULL,
  limitations TEXT,
  recommendations TEXT,
  completed_on DATE NOT NULL,
  evidence_url TEXT,
  report_url TEXT,
  publication_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'completed', 'published')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (evidence_url IS NULL OR evidence_url ~* '^https://'),
  CHECK (report_url IS NULL OR report_url ~* '^https://'),
  CHECK (publication_url IS NULL OR publication_url ~* '^https://'),
  CHECK (status = 'draft' OR evidence_url IS NOT NULL OR report_url IS NOT NULL),
  CHECK (status <> 'published' OR publication_url IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS research_outputs_project_idx
  ON research_outputs(project_id, completed_on DESC, created_at DESC);
DROP TRIGGER IF EXISTS research_outputs_set_updated_at ON research_outputs;
CREATE TRIGGER research_outputs_set_updated_at BEFORE UPDATE ON research_outputs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
