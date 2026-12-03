-- Rwanda administrative location hierarchy used by the application.
CREATE TABLE IF NOT EXISTS rwanda_districts (
  code VARCHAR(24) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS rwanda_sectors (
  code VARCHAR(80) PRIMARY KEY,
  district_code VARCHAR(24) NOT NULL REFERENCES rwanda_districts(code) ON UPDATE CASCADE ON DELETE RESTRICT,
  name VARCHAR(120) NOT NULL,
  UNIQUE (district_code, name)
);
CREATE INDEX IF NOT EXISTS rwanda_sectors_district_idx ON rwanda_sectors(district_code, name);

CREATE TABLE IF NOT EXISTS rwanda_cells (
  code VARCHAR(24) PRIMARY KEY,
  sector_code VARCHAR(80) NOT NULL REFERENCES rwanda_sectors(code) ON UPDATE CASCADE ON DELETE RESTRICT,
  name VARCHAR(120) NOT NULL,
  UNIQUE (sector_code, name)
);
CREATE INDEX IF NOT EXISTS rwanda_cells_sector_idx ON rwanda_cells(sector_code, name);

CREATE TABLE IF NOT EXISTS rwanda_villages (
  code VARCHAR(80) PRIMARY KEY,
  cell_code VARCHAR(24) NOT NULL REFERENCES rwanda_cells(code) ON UPDATE CASCADE ON DELETE RESTRICT,
  name VARCHAR(120) NOT NULL,
  UNIQUE (cell_code, name)
);
CREATE INDEX IF NOT EXISTS rwanda_villages_cell_idx ON rwanda_villages(cell_code, name);
