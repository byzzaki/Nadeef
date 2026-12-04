-- Nadeef OS V4 supplemental PROPOSAL ONLY; not executed by GitHub demo.
-- Apply with reviewed migrations and database/role credentials on production, after V3 schema.
-- Requirement: preserve audit, organization tenancy, soft deletes and access controls.
BEGIN;
ALTER TABLE user_permissions DROP CONSTRAINT IF EXISTS user_permissions_section_check;
ALTER TABLE user_permissions ADD CONSTRAINT user_permissions_section_check CHECK (section IN ('director','marketing','sales','callcenter','operations','leader','accountant','warehouse','academy'));

CREATE TABLE IF NOT EXISTS user_entry_settings (
 user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 show_department_launcher boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS user_action_permissions (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 permission_key text NOT NULL, enabled boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid REFERENCES users(id),
 PRIMARY KEY(user_id,permission_key)
);
CREATE TABLE IF NOT EXISTS booking_area_catalog (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 name_ar text NOT NULL, normalized_ar text NOT NULL,
 zone_code text NOT NULL CHECK(zone_code IN ('karkh1','karkh2','rasafa1','rasafa2')),
 origin text NOT NULL DEFAULT 'V6.2.4', active boolean NOT NULL DEFAULT true,
 verified_by uuid REFERENCES users(id), verified_at timestamptz,
 UNIQUE(org_id,normalized_ar)
);
CREATE TABLE IF NOT EXISTS booking_zone_config (
 org_id uuid NOT NULL REFERENCES organizations(id),zone_code text NOT NULL CHECK(zone_code IN ('karkh1','karkh2','rasafa1','rasafa2')),
 accepting_bookings boolean NOT NULL DEFAULT true, updated_by uuid REFERENCES users(id),
 updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(org_id,zone_code)
);
CREATE TABLE IF NOT EXISTS area_adoption_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 suggested_name text NOT NULL, suggested_zone text NOT NULL,
 note text, status text NOT NULL DEFAULT 'pending' CHECK(status IN('pending','approved','rejected')),
 requested_by uuid NOT NULL REFERENCES users(id), reviewed_by uuid REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now(),reviewed_at timestamptz
);
CREATE TABLE IF NOT EXISTS employee_document_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employee_id uuid NOT NULL REFERENCES employees(id),
 file_key text NOT NULL, original_name text NOT NULL, mime_type text,
 kind text NOT NULL CHECK(kind IN('contract','photo','other')),
 uploaded_by uuid NOT NULL REFERENCES users(id),created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS agreement_document_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 agreement_type text NOT NULL CHECK(agreement_type IN ('b2b','influencer')),
 agreement_external_id text NOT NULL, file_key text NOT NULL, original_name text NOT NULL,
 uploaded_by uuid NOT NULL REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS academy_courses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 title text NOT NULL, department text NOT NULL, description text, source_url text, attachment_key text,
 published boolean NOT NULL DEFAULT false,created_by uuid NOT NULL REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS academy_stages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),course_id uuid NOT NULL REFERENCES academy_courses(id),
 ordinal integer NOT NULL, title text NOT NULL, content_json jsonb NOT NULL DEFAULT '{}'::jsonb,
 source_version text NOT NULL DEFAULT 'Masterclass-V2',UNIQUE(course_id,ordinal)
);
CREATE TABLE IF NOT EXISTS academy_questions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),stage_id uuid NOT NULL REFERENCES academy_stages(id),
 ordinal integer NOT NULL, question text NOT NULL, answers_json jsonb NOT NULL,
 correct_choice_index smallint NOT NULL CHECK(correct_choice_index BETWEEN 0 AND 3),
 explanation text, UNIQUE(stage_id,ordinal)
);
CREATE TABLE IF NOT EXISTS academy_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id),
 stage_id uuid NOT NULL REFERENCES academy_stages(id), score_percent smallint NOT NULL CHECK(score_percent BETWEEN 0 AND 100),
 passed boolean NOT NULL, answers_json jsonb NOT NULL, submitted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS academy_attempts_user_stage_idx ON academy_attempts(user_id,stage_id,submitted_at DESC);
CREATE TABLE IF NOT EXISTS training_insights (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),org_id uuid NOT NULL REFERENCES organizations(id),
 source_conversation_id uuid REFERENCES conversations(id), category text NOT NULL,
 evidence_redacted text, recommendation text, confidence numeric(4,3), reviewed_by uuid REFERENCES users(id),
 status text NOT NULL DEFAULT 'human_review',created_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;

-- SEPARATE FEEDBACK SERVICE/DB (same logical schema illustrative, DO NOT blindly
-- execute inside the main payroll/CRM DB). IDs are external FK references validated
-- by feedback API against authoritative booking/customer service; do not write financial ledger.
-- CREATE TABLE feedback_entries (
--   id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL,
--   customer_external_id uuid NOT NULL,booking_external_id uuid NOT NULL,
--   visit_external_id uuid,clean_score smallint NOT NULL CHECK(clean_score BETWEEN 1 AND 5),
--   speed_score smallint NOT NULL CHECK(speed_score BETWEEN 1 AND 5),
--   professional_score smallint NOT NULL CHECK(professional_score BETWEEN 1 AND 5),
--   value_score smallint NOT NULL CHECK(value_score BETWEEN 1 AND 5),
--   extra_amount_iqd bigint NOT NULL DEFAULT 0 CHECK(extra_amount_iqd>=0),
--   delay_minutes integer NOT NULL DEFAULT 0 CHECK(delay_minutes>=0),
--   media_keys text[] NOT NULL DEFAULT '{}', notes text,
--   entered_by_user_id uuid NOT NULL, evaluated_at timestamptz NOT NULL DEFAULT now(),
--   UNIQUE(organization_id,booking_external_id)
-- );
