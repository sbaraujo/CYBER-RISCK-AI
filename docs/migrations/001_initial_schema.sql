-- SYGMA CYBERRISK AI v3.0 — Initial On-Premises PostgreSQL Schema (Migration 001)
-- Compatible with PostgreSQL 16+. Enforces tenant isolation via org_id,
-- optimistic locking via version, foreign keys, and append-only audit logging.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS organizations (
  org_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sector TEXT NOT NULL,
  country CHAR(2) NOT NULL DEFAULT 'BR',
  plan TEXT NOT NULL DEFAULT 'enterprise',
  owner_id TEXT NOT NULL,
  demo_mode BOOLEAN NOT NULL DEFAULT FALSE,
  matrix_threshold_moderate INT NOT NULL DEFAULT 5 CHECK (matrix_threshold_moderate >= 2 AND matrix_threshold_moderate <= 25),
  matrix_threshold_high INT NOT NULL DEFAULT 10,
  matrix_threshold_critical INT NOT NULL DEFAULT 17,
  copi_weights JSONB,
  enabled_modules JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (matrix_threshold_moderate < matrix_threshold_high AND matrix_threshold_high < matrix_threshold_critical)
);

CREATE TABLE IF NOT EXISTS org_members (
  org_id TEXT NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
  uid TEXT NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT,
  department TEXT,
  role TEXT NOT NULL CHECK (role IN (
    'super_admin','org_admin','risk_manager','auditor','compliance_officer',
    'incident_responder','continuity_manager','executive','analyst','instructor','student','readonly'
  )),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','invited','suspended')),
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (org_id, uid)
);

CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  environment TEXT NOT NULL,
  owner TEXT,
  criticality INT CHECK (criticality BETWEEN 1 AND 5),
  data_classification TEXT,
  value_estimate NUMERIC(18,2) DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INT NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_assets_org_id ON assets(org_id);

CREATE TABLE IF NOT EXISTS risks (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
  asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  department TEXT,
  inherent_likelihood INT NOT NULL CHECK (inherent_likelihood BETWEEN 1 AND 5),
  inherent_impact INT NOT NULL CHECK (inherent_impact BETWEEN 1 AND 5),
  inherent_score INT NOT NULL CHECK (inherent_score BETWEEN 1 AND 25),
  inherent_level TEXT NOT NULL,
  residual_likelihood INT CHECK (residual_likelihood BETWEEN 1 AND 5),
  residual_impact INT CHECK (residual_impact BETWEEN 1 AND 5),
  residual_score INT CHECK (residual_score BETWEEN 1 AND 25),
  residual_level TEXT,
  sle NUMERIC(18,2),
  aro NUMERIC(10,4),
  ale NUMERIC(18,2),
  treatment TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  version INT NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_risks_org_id ON risks(org_id);

CREATE TABLE IF NOT EXISTS vulnerabilities (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
  cve_id TEXT,
  title TEXT NOT NULL,
  severity TEXT NOT NULL,
  cvss_score NUMERIC(3,1),
  epss_score NUMERIC(5,4),
  cisa_kev BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'open',
  affected_asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
  version INT NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_vuln_org_id ON vulnerabilities(org_id);
CREATE INDEX IF NOT EXISTS idx_vuln_cve ON vulnerabilities(cve_id);

CREATE TABLE IF NOT EXISTS audits (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
  framework TEXT NOT NULL,
  domain TEXT NOT NULL,
  control_ref TEXT NOT NULL,
  requirement TEXT NOT NULL,
  status TEXT NOT NULL,
  evidence_note TEXT,
  version INT NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audits_org_id ON audits(org_id);

CREATE TABLE IF NOT EXISTS audit_findings (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
  audit_id TEXT REFERENCES audits(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  severity TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  owner TEXT,
  due_date DATE,
  version INT NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_findings_org_id ON audit_findings(org_id);

CREATE TABLE IF NOT EXISTS copi_snapshots (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES organizations(org_id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  period_tag TEXT,
  overall_score NUMERIC(5,2) NOT NULL,
  band_label TEXT NOT NULL,
  methodology_version TEXT NOT NULL DEFAULT 'COPI v2.0',
  weights JSONB NOT NULL,
  dimension_scores JSONB NOT NULL,
  unassessed_dimensions JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  recorded_by TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_copi_org_id ON copi_snapshots(org_id);

-- Append-only structured audit trail (updates/deletes blocked by trigger)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL,
  actor_uid TEXT NOT NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('ALLOWED','DENIED','INFO')),
  route TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_org_ts ON audit_logs(org_id, created_at DESC);

CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only; updates and deletes are prohibited.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();
