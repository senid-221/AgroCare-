-- Admin-managed disease and treatment knowledge library.
CREATE TABLE IF NOT EXISTS disease_library (
  id VARCHAR(100) PRIMARY KEY,
  category VARCHAR(20) NOT NULL CHECK (category IN ('crop', 'livestock')),
  name VARCHAR(220) NOT NULL,
  scientific_name VARCHAR(220),
  hosts TEXT NOT NULL,
  signs TEXT NOT NULL,
  management TEXT NOT NULL,
  medicines TEXT NOT NULL,
  prevention TEXT NOT NULL,
  urgency VARCHAR(20) NOT NULL DEFAULT 'routine' CHECK (urgency IN ('routine', 'urgent', 'report')),
  sources JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sources) = 'array'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS disease_library_category_idx ON disease_library(category, name);
