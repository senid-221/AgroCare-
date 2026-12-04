-- AgroCare Research Center: institutional research project management.
CREATE TABLE IF NOT EXISTS research_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(220) NOT NULL,
  research_area VARCHAR(30) NOT NULL CHECK (research_area IN ('crop', 'livestock', 'cross_cutting')),
  focus VARCHAR(220) NOT NULL,
  objective TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'planning'
    CHECK (status IN ('draft', 'planning', 'active', 'paused', 'completed', 'archived')),
  lead_organization VARCHAR(180) NOT NULL DEFAULT 'AgroCare',
  start_date DATE,
  target_end_date DATE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS research_projects_status_idx ON research_projects(status, created_at DESC);
DROP TRIGGER IF EXISTS research_projects_set_updated_at ON research_projects;
CREATE TRIGGER research_projects_set_updated_at BEFORE UPDATE ON research_projects
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS research_team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  full_name VARCHAR(160) NOT NULL,
  institution VARCHAR(180) NOT NULL,
  expertise VARCHAR(180) NOT NULL,
  email VARCHAR(190),
  role VARCHAR(30) NOT NULL DEFAULT 'collaborator'
    CHECK (role IN ('principal_investigator', 'researcher', 'laboratory_partner', 'advisor', 'collaborator')),
  status VARCHAR(20) NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('proposed', 'invited', 'confirmed', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS research_team_project_idx ON research_team_members(project_id, created_at);

CREATE TABLE IF NOT EXISTS research_experiments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  title VARCHAR(220) NOT NULL,
  hypothesis TEXT NOT NULL,
  method_summary TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'awaiting_approval', 'approved', 'in_progress', 'completed', 'stopped')),
  outcome_summary TEXT,
  safety_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  approval_reference VARCHAR(180),
  lead_researcher VARCHAR(160),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS research_experiments_project_idx ON research_experiments(project_id, created_at DESC);
DROP TRIGGER IF EXISTS research_experiments_set_updated_at ON research_experiments;
CREATE TRIGGER research_experiments_set_updated_at BEFORE UPDATE ON research_experiments
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS research_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  title VARCHAR(260) NOT NULL,
  authors VARCHAR(260),
  publication_year SMALLINT CHECK (publication_year BETWEEN 1900 AND 2100),
  source_url TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS research_references_project_idx ON research_references(project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS research_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES research_projects(id) ON DELETE CASCADE,
  title VARCHAR(220) NOT NULL,
  document_type VARCHAR(30) NOT NULL DEFAULT 'other'
    CHECK (document_type IN ('concept_note', 'protocol', 'report', 'approval', 'dataset', 'other')),
  file_url TEXT NOT NULL,
  notes TEXT,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS research_documents_project_idx ON research_documents(project_id, created_at DESC);

-- Seed the initial RYMV research project. It is a proposal, not a validated treatment.
INSERT INTO research_projects
  (slug, title, research_area, focus, objective, status, lead_organization)
VALUES
  ('rymv-therapeutic-research',
   'RYMV – Ikivejuru: ubushakashatsi ku buryo bushobora kugabanya ubwandu',
   'crop',
   'Rice Yellow Mottle Virus (RYMV)',
   'Gusuzuma uburyo bushingiye kuri siyansi bushobora kugabanya ubwandu bwa RYMV mu muceri wamaze kwandura, kunoza ubuzima bw’igihingwa no kugabanya igihombo. Nta muti ukiza RYMV wemejwe muri uyu mushinga; ubushakashatsi bugomba kubanza kwemezwa n’abahanga.',
   'planning',
   'AgroCare')
ON CONFLICT (slug) DO NOTHING;
