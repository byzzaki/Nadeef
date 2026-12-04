-- NADEEF OS V3 - FUTURE PostgreSQL schema proposal / NOT used by GitHub Pages demo.
-- For the implementation programmer. Adapt migrations, ownership, RLS/tenant policy and indexes.
-- All monetary integers are Iraqi dinars (IQD) unless stated; no floating-point money.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE organizations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL DEFAULT 'نظيف', timezone text NOT NULL DEFAULT 'Asia/Baghdad', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 email text NOT NULL,
 password_hash text NOT NULL, display_name text NOT NULL, role_key text NOT NULL,
 active boolean NOT NULL DEFAULT true, primary_section text NOT NULL,
 email_verified_at timestamptz, last_login_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), disabled_at timestamptz
);
CREATE UNIQUE INDEX users_org_email_ux ON users(org_id, lower(email));
CREATE TABLE user_permissions (
 org_id uuid NOT NULL REFERENCES organizations(id), user_id uuid NOT NULL REFERENCES users(id),
 section text NOT NULL CHECK (section IN ('director','marketing','sales','callcenter','operations','leader','accountant','warehouse')),
 access_level text NOT NULL CHECK (access_level IN ('none','view','edit')),
 updated_at timestamptz NOT NULL DEFAULT now(), updated_by uuid REFERENCES users(id),
 PRIMARY KEY(user_id,section)
);
CREATE TABLE user_special_grants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id),
 privilege text NOT NULL, granted_by uuid NOT NULL REFERENCES users(id),
 expires_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz
);
CREATE TABLE employees (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 user_id uuid UNIQUE REFERENCES users(id), display_name text NOT NULL, job_title text NOT NULL,
 department text NOT NULL, started_on date NOT NULL, left_on date,
 base_salary_iqd bigint NOT NULL DEFAULT 0 CHECK(base_salary_iqd>=0), status text NOT NULL DEFAULT 'active',
 payroll_notes text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE salary_versions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employee_id uuid NOT NULL REFERENCES employees(id),
 valid_from date NOT NULL, base_salary_iqd bigint NOT NULL CHECK(base_salary_iqd>=0),
 approved_by uuid REFERENCES users(id), reason text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE teams (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 name text NOT NULL, leader_user_id uuid REFERENCES users(id), active boolean NOT NULL DEFAULT true,
 weekday_off smallint NOT NULL DEFAULT 2 CHECK(weekday_off BETWEEN 0 AND 6),
 demo_only boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE team_members (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), team_id uuid NOT NULL REFERENCES teams(id),
 employee_id uuid NOT NULL REFERENCES employees(id), began_on date NOT NULL, ended_on date,
 UNIQUE(team_id,employee_id,began_on)
);
CREATE TABLE attendance_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employee_id uuid NOT NULL REFERENCES employees(id),
 work_date date NOT NULL, state text NOT NULL CHECK(state IN('present','absent','leave','other')),
 note text, requested_by uuid REFERENCES users(id), approved_by uuid REFERENCES users(id),
 approved_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(employee_id,work_date)
);
CREATE TABLE customers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 display_name text NOT NULL, primary_phone text NOT NULL, normalized_phone text NOT NULL,
 area text, zone text, address text, map_url text, banned_at timestamptz,
 ban_reason text, ban_actor uuid REFERENCES users(id), no_marketing boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customers_phone_idx ON customers(org_id,normalized_phone);
CREATE TABLE customer_contacts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_id uuid NOT NULL REFERENCES customers(id),
 kind text NOT NULL, value text NOT NULL, normalized_value text, is_primary boolean NOT NULL DEFAULT false
);
CREATE TABLE conversations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 customer_id uuid REFERENCES customers(id), channel text NOT NULL CHECK(channel IN('whatsapp','instagram','facebook','internal','other')),
 external_thread_id text, assigned_user_id uuid REFERENCES users(id),
 state text NOT NULL DEFAULT 'open', ai_mode text NOT NULL DEFAULT 'off',
 ai_paused_until_human_release boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(org_id,channel,external_thread_id)
);
CREATE TABLE messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid NOT NULL REFERENCES conversations(id),
 direction text NOT NULL, author_user_id uuid REFERENCES users(id), body text,
 external_message_id text, sent_at timestamptz, delivered_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX messages_conversation_idx ON messages(conversation_id,created_at DESC);
CREATE TABLE leads (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 customer_id uuid REFERENCES customers(id), owner_user_id uuid REFERENCES users(id),
 kind text NOT NULL CHECK(kind IN('B2B','B2C')), stage text NOT NULL,
 requested_service text, estimated_amount_iqd bigint, next_followup_at timestamptz,
 assigned_callcenter_user_id uuid REFERENCES users(id), handoff_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE lead_activities (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lead_id uuid NOT NULL REFERENCES leads(id),
 actor_user_id uuid REFERENCES users(id), kind text NOT NULL,
 brochures_count int NOT NULL DEFAULT 0 CHECK(brochures_count>=0), note text, occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE lead_handoffs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lead_id uuid NOT NULL REFERENCES leads(id),
 from_user_id uuid NOT NULL REFERENCES users(id), to_department text NOT NULL DEFAULT 'callcenter',
 status text NOT NULL DEFAULT 'sent', created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(lead_id,to_department)
);
CREATE TABLE price_policies (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 version int NOT NULL, effective_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL CHECK(status IN('draft','active','archived')),
 changed_by uuid REFERENCES users(id), note text, UNIQUE(org_id,version)
);
CREATE TABLE price_cells (
 policy_id uuid NOT NULL REFERENCES price_policies(id), service_code text NOT NULL,
 size_liters int NOT NULL, item_count int NOT NULL CHECK(item_count>0), amount_iqd bigint NOT NULL CHECK(amount_iqd>=0),
 PRIMARY KEY(policy_id,service_code,size_liters,item_count)
);
CREATE TABLE quotes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 customer_id uuid NOT NULL REFERENCES customers(id), lead_id uuid REFERENCES leads(id),
 price_policy_id uuid REFERENCES price_policies(id), version int NOT NULL DEFAULT 1,
 status text NOT NULL DEFAULT 'draft', subtotal_iqd bigint NOT NULL DEFAULT 0,
 total_discount_iqd bigint NOT NULL DEFAULT 0, total_iqd bigint NOT NULL DEFAULT 0,
 exception_approval_id uuid, created_by uuid REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE quote_lines (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), quote_id uuid NOT NULL REFERENCES quotes(id),
 service_code text NOT NULL, size_liters int, qty numeric(12,3) NOT NULL,
 unit_price_iqd bigint, line_total_iqd bigint NOT NULL, note text
);
CREATE TABLE bookings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 customer_id uuid NOT NULL REFERENCES customers(id), quote_id uuid REFERENCES quotes(id),
 lead_id uuid REFERENCES leads(id), team_id uuid REFERENCES teams(id),
 assigned_callcenter_user_id uuid REFERENCES users(id),
 zone text NOT NULL, neighborhood text, address text, location_url text,
 local_visit_date date NOT NULL, local_start time NOT NULL, duration_minutes int NOT NULL CHECK(duration_minutes BETWEEN 30 AND 120),
 start_utc timestamptz, end_utc timestamptz,
 flexibility text NOT NULL DEFAULT 'limited' CHECK(flexibility IN('fixed','limited','flexible')),
 service_notes text, status text NOT NULL DEFAULT 'draft',
 total_iqd bigint NOT NULL DEFAULT 0 CHECK(total_iqd>=0),
 total_tanks numeric(12,3) NOT NULL DEFAULT 0,
 filters_qty int NOT NULL DEFAULT 0 CHECK(filters_qty>=0), wrap_tanks numeric(12,3) NOT NULL DEFAULT 0,
 cancel_reason text, cancelled_at timestamptz, customer_confirmed_at timestamptz,
 revision int NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bookings_schedule_idx ON bookings(team_id,local_visit_date,local_start) WHERE status NOT IN ('cancelled','incomplete');
-- In production use SERIALIZABLE / advisory locks and/or PostgreSQL exclusion constraints on [start_utc,end_utc).
-- This plain index alone DOES NOT prevent two overlapping bookings.
CREATE TABLE booking_lines (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL REFERENCES bookings(id),
 service_code text NOT NULL, size_liters int, qty numeric(12,3) NOT NULL,
 line_total_iqd bigint NOT NULL, applied_price_version int NOT NULL, metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE booking_history (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL REFERENCES bookings(id),
 actor_user_id uuid REFERENCES users(id), change_kind text NOT NULL,
 before_json jsonb, after_json jsonb, reason text NOT NULL,
 occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE calendar_slot_holds (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid REFERENCES bookings(id),
 team_id uuid NOT NULL REFERENCES teams(id), start_utc timestamptz NOT NULL, end_utc timestamptz NOT NULL,
 held_by_user_id uuid REFERENCES users(id), expires_at timestamptz NOT NULL, consumed_at timestamptz
);
CREATE TABLE visits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid NOT NULL UNIQUE REFERENCES bookings(id),
 team_id uuid NOT NULL REFERENCES teams(id), state text NOT NULL DEFAULT 'assigned',
 departed_at timestamptz, arrived_at timestamptz, started_at timestamptz, completed_at timestamptz,
 actual_tanks numeric(12,3), safety_passed boolean, no_reply_started_at timestamptz,
 actual_notes text, work_verified_by uuid REFERENCES users(id)
);
CREATE TABLE visit_steps (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), visit_id uuid NOT NULL REFERENCES visits(id),
 step_key text NOT NULL, status text NOT NULL DEFAULT 'pending', actor_user_id uuid REFERENCES users(id),
 occurred_at timestamptz, note text, UNIQUE(visit_id,step_key)
);
CREATE TABLE protected_files (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 object_key text NOT NULL UNIQUE, sha256 text, mime_type text NOT NULL,
 uploaded_by uuid REFERENCES users(id), uploaded_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz,
 classified_as text NOT NULL DEFAULT 'private'
);
CREATE TABLE visit_media (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), visit_id uuid NOT NULL REFERENCES visits(id),
 protected_file_id uuid NOT NULL REFERENCES protected_files(id), stage text NOT NULL, consent_ref text
);
CREATE TABLE approvals (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 kind text NOT NULL, entity_kind text NOT NULL, entity_id uuid,
 requested_by uuid REFERENCES users(id), amount_iqd bigint,
 reason text, context jsonb NOT NULL DEFAULT '{}'::jsonb,
 state text NOT NULL DEFAULT 'pending', decided_by uuid REFERENCES users(id), decided_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), version int NOT NULL DEFAULT 1
);
ALTER TABLE quotes ADD CONSTRAINT quotes_exception_approval_fk FOREIGN KEY(exception_approval_id) REFERENCES approvals(id);
CREATE TABLE issues (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 booking_id uuid REFERENCES bookings(id), reported_by uuid REFERENCES users(id),
 assigned_to uuid REFERENCES users(id), severity text NOT NULL DEFAULT 'medium',
 category text NOT NULL, title text NOT NULL, description text, status text NOT NULL DEFAULT 'open',
 escalated_to_director_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), closed_at timestamptz
);
CREATE TABLE internal_team_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), team_id uuid NOT NULL REFERENCES teams(id),
 sender_user_id uuid NOT NULL REFERENCES users(id), body text NOT NULL,
 urgent boolean NOT NULL DEFAULT false, acknowledged_by uuid REFERENCES users(id),
 acknowledged_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 target_user_id uuid REFERENCES users(id), target_role text, target_team_id uuid REFERENCES teams(id),
 source_event_id uuid, category text NOT NULL, priority text NOT NULL DEFAULT 'normal',
 title text NOT NULL, body text, deep_link text,
 deadline_at timestamptz, read_at timestamptz, ack_at timestamptz,
 status text NOT NULL DEFAULT 'created', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE notification_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notification_id uuid NOT NULL REFERENCES notifications(id),
 channel text NOT NULL, attempt_count int NOT NULL DEFAULT 0,
 state text NOT NULL DEFAULT 'pending', last_attempt_at timestamptz, delivered_at timestamptz,
 provider_message_id text, error_text text
);
CREATE TABLE scheduled_jobs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 kind text NOT NULL, owner_entity_id uuid, run_at timestamptz NOT NULL,
 state text NOT NULL DEFAULT 'scheduled', dedupe_key text UNIQUE,
 last_attempt_at timestamptz, completed_at timestamptz, payload jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE stock_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 name text NOT NULL, sku text, kind text NOT NULL CHECK(kind IN('durable','consumable')),
 unit text NOT NULL, min_qty numeric(14,3) NOT NULL DEFAULT 0,
 is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX stock_sku_org_ux ON stock_items(org_id,sku) WHERE sku IS NOT NULL;
CREATE TABLE stock_batches (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), item_id uuid NOT NULL REFERENCES stock_items(id),
 original_qty numeric(14,3) NOT NULL, unit_price_iqd bigint NOT NULL,
 purchased_on date NOT NULL, receipt_file_id uuid REFERENCES protected_files(id),
 created_by uuid REFERENCES users(id), note text
);
CREATE TABLE stock_movements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 item_id uuid NOT NULL REFERENCES stock_items(id), batch_id uuid REFERENCES stock_batches(id),
 source_team_id uuid REFERENCES teams(id), target_team_id uuid REFERENCES teams(id),
 visit_id uuid REFERENCES visits(id), kind text NOT NULL CHECK(kind IN('initial','purchase','issue','return','consume','damage','correction','reversal')),
 qty numeric(14,3) NOT NULL CHECK(qty>0), unit_cost_iqd bigint,
 note text, created_by uuid REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE durable_equipment (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), item_id uuid NOT NULL REFERENCES stock_items(id),
 serial_no text, assigned_team_id uuid REFERENCES teams(id), status text NOT NULL DEFAULT 'available',
 acquired_on date, last_maintenance_at date, note text
);
CREATE TABLE purchase_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 requester_user_id uuid REFERENCES users(id), estimated_total_iqd bigint NOT NULL,
 status text NOT NULL DEFAULT 'pending', approval_id uuid REFERENCES approvals(id),
 funded_at timestamptz, settled_at timestamptz, returned_iqd bigint NOT NULL DEFAULT 0,
 note text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE purchase_request_lines (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), purchase_request_id uuid NOT NULL REFERENCES purchase_requests(id),
 stock_item_id uuid REFERENCES stock_items(id), name_snapshot text NOT NULL,
 qty numeric(14,3) NOT NULL, estimated_unit_price_iqd bigint NOT NULL
);
CREATE TABLE purchases (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 purchase_request_id uuid REFERENCES purchase_requests(id), purchased_by uuid REFERENCES users(id),
 payer_user_id uuid REFERENCES users(id), purchased_on date NOT NULL,
 amount_iqd bigint NOT NULL, receipt_file_id uuid REFERENCES protected_files(id),
 note text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payment_receipts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), booking_id uuid REFERENCES bookings(id),
 paid_by_customer_id uuid REFERENCES customers(id), collected_by uuid REFERENCES users(id),
 method text NOT NULL, gross_iqd bigint NOT NULL CHECK(gross_iqd>=0),
 collected_at timestamptz NOT NULL, verified_at timestamptz, note text
);
CREATE TABLE cash_handovers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 from_user_id uuid NOT NULL REFERENCES users(id), to_user_id uuid NOT NULL REFERENCES users(id),
 from_team_id uuid REFERENCES teams(id), method text NOT NULL CHECK(method IN('physical_cash','bank_transfer')),
 gross_iqd bigint NOT NULL CHECK(gross_iqd>0), fee_iqd bigint NOT NULL DEFAULT 0 CHECK(fee_iqd>=0),
 net_iqd bigint NOT NULL CHECK(net_iqd>=0),
 receipt_file_id uuid REFERENCES protected_files(id), note text,
 status text NOT NULL DEFAULT 'pending', ops_ack_by uuid REFERENCES users(id),
 accountant_verified_by uuid REFERENCES users(id), accountant_verified_at timestamptz,
 disputed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(net_iqd = gross_iqd-fee_iqd),
 CHECK(method <> 'bank_transfer' OR receipt_file_id IS NOT NULL)
);
CREATE TABLE ledger_accounts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 code text NOT NULL, name text NOT NULL, kind text NOT NULL, UNIQUE(org_id,code)
);
CREATE TABLE ledger_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 source_kind text NOT NULL, source_id uuid NOT NULL, occurred_at timestamptz NOT NULL DEFAULT now(),
 created_by uuid REFERENCES users(id), reversed_by_entry_id uuid REFERENCES ledger_entries(id),
 memo text, UNIQUE(source_kind,source_id)
);
CREATE TABLE ledger_lines (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ledger_entry_id uuid NOT NULL REFERENCES ledger_entries(id),
 account_id uuid NOT NULL REFERENCES ledger_accounts(id), debit_iqd bigint NOT NULL DEFAULT 0,
 credit_iqd bigint NOT NULL DEFAULT 0, CHECK(debit_iqd>=0 AND credit_iqd>=0),
 CHECK((debit_iqd=0 AND credit_iqd>0) OR (credit_iqd=0 AND debit_iqd>0))
);
-- Enforce sum(debits) = sum(credits) per entry using deferred trigger in production.
CREATE TABLE expenses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 kind text NOT NULL, category text NOT NULL, amount_iqd bigint NOT NULL CHECK(amount_iqd>=0),
 payer_user_id uuid REFERENCES users(id), visit_id uuid REFERENCES visits(id),
 stock_purchase_id uuid REFERENCES purchases(id), note text, spent_on date NOT NULL,
 receipt_file_id uuid REFERENCES protected_files(id), created_by uuid REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE recurring_expenses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 title text NOT NULL, category text NOT NULL, amount_iqd bigint NOT NULL,
 day_of_month int NOT NULL CHECK(day_of_month BETWEEN 1 AND 31),
 enabled boolean NOT NULL DEFAULT true, next_due_on date, created_by uuid REFERENCES users(id)
);
CREATE TABLE recurring_expense_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), recurring_expense_id uuid NOT NULL REFERENCES recurring_expenses(id),
 due_on date NOT NULL, expense_id uuid REFERENCES expenses(id),
 paid_by uuid REFERENCES users(id), paid_at timestamptz, UNIQUE(recurring_expense_id,due_on)
);
CREATE TABLE promo_budgets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 month_start date NOT NULL, budget_iqd bigint NOT NULL,
 carried_forward_iqd bigint NOT NULL DEFAULT 0, approved_by uuid REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(org_id,month_start)
);
CREATE TABLE payroll_periods (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 period_start date NOT NULL, period_end date NOT NULL, status text NOT NULL DEFAULT 'draft',
 submitted_by uuid REFERENCES users(id), approved_by uuid REFERENCES users(id),
 approved_at timestamptz, paid_at timestamptz, UNIQUE(org_id,period_start,period_end)
);
CREATE TABLE payroll_lines (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), payroll_period_id uuid NOT NULL REFERENCES payroll_periods(id),
 employee_id uuid NOT NULL REFERENCES employees(id), base_iqd bigint NOT NULL DEFAULT 0,
 bonus_iqd bigint NOT NULL DEFAULT 0, deduction_iqd bigint NOT NULL DEFAULT 0,
 advance_offset_iqd bigint NOT NULL DEFAULT 0, attendance_adjustment_iqd bigint NOT NULL DEFAULT 0,
 net_payable_iqd bigint NOT NULL DEFAULT 0, notes text, UNIQUE(payroll_period_id,employee_id)
);
CREATE TABLE payroll_advances (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employee_id uuid NOT NULL REFERENCES employees(id),
 amount_iqd bigint NOT NULL CHECK(amount_iqd>0), requested_by uuid REFERENCES users(id),
 approval_id uuid REFERENCES approvals(id), state text NOT NULL DEFAULT 'requested',
 paid_at timestamptz, note text, requested_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payroll_deductions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employee_id uuid NOT NULL REFERENCES employees(id),
 amount_iqd bigint NOT NULL CHECK(amount_iqd>0), reason text NOT NULL,
 approved_by_ops uuid REFERENCES users(id), occurred_on date NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE payroll_bonuses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), employee_id uuid NOT NULL REFERENCES employees(id),
 amount_iqd bigint NOT NULL CHECK(amount_iqd>=0),
 source_kind text NOT NULL, source_ref text, policy_version text,
 approved_by uuid REFERENCES users(id), occurred_on date NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE marketing_content (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 type text NOT NULL CHECK(type IN('video','post')), title text NOT NULL, stage text NOT NULL,
 priority text, funnel text, planned_on date, published_on date,
 owner_user_id uuid REFERENCES users(id), script_text text, note text,
 approval_id uuid REFERENCES approvals(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE marketing_revisions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), content_id uuid NOT NULL REFERENCES marketing_content(id),
 version_no int NOT NULL, script_text text NOT NULL, changed_by uuid REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(content_id,version_no)
);
CREATE TABLE marketing_labels (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 label_name text NOT NULL, color text, category text NOT NULL DEFAULT 'custom', UNIQUE(org_id,label_name)
);
CREATE TABLE marketing_content_labels (
 content_id uuid NOT NULL REFERENCES marketing_content(id),
 label_id uuid NOT NULL REFERENCES marketing_labels(id), PRIMARY KEY(content_id,label_id)
);
CREATE TABLE marketing_months (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 month_start date NOT NULL, instagram_views bigint NOT NULL DEFAULT 0, tiktok_views bigint NOT NULL DEFAULT 0,
 followers_total bigint NOT NULL DEFAULT 0, messages_total bigint NOT NULL DEFAULT 0,
 videos_published int NOT NULL DEFAULT 0, posts_published int NOT NULL DEFAULT 0,
 recorded_by uuid REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(org_id,month_start)
);
CREATE TABLE influencers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 display_name text NOT NULL, contact text, asked_fee_iqd bigint,
 status text NOT NULL DEFAULT 'candidate', creative_idea text, script text,
 notes text, owner_id uuid REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE sales_contracts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 customer_id uuid NOT NULL REFERENCES customers(id), lead_id uuid REFERENCES leads(id),
 title text NOT NULL, service text NOT NULL,
 contracted_visits int NOT NULL CHECK(contracted_visits>0), frequency text NOT NULL,
 negotiated_total_iqd bigint NOT NULL, status text NOT NULL DEFAULT 'draft',
 starts_on date, ends_on date, terms text, approved_by uuid REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE contract_visits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contract_id uuid NOT NULL REFERENCES sales_contracts(id),
 booking_id uuid UNIQUE REFERENCES bookings(id), ordinal int NOT NULL,
 planned_on date, status text NOT NULL DEFAULT 'planned', UNIQUE(contract_id,ordinal)
);
CREATE TABLE audit_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 actor_user_id uuid REFERENCES users(id), action text NOT NULL,
 entity_kind text, entity_id text, before_json jsonb, after_json jsonb,
 reason text, request_id text, source_ip inet, occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE outbox_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES organizations(id),
 event_type text NOT NULL, aggregate_kind text NOT NULL, aggregate_id uuid,
 payload jsonb NOT NULL, dedupe_key text UNIQUE, created_at timestamptz NOT NULL DEFAULT now(),
 published_at timestamptz, delivery_attempts int NOT NULL DEFAULT 0
);
CREATE INDEX audit_org_time_idx ON audit_events(org_id,occurred_at DESC);
CREATE INDEX outbox_pending_idx ON outbox_events(created_at) WHERE published_at IS NULL;
CREATE INDEX notifications_target_idx ON notifications(target_user_id,created_at DESC) WHERE read_at IS NULL;
CREATE INDEX bookings_customer_idx ON bookings(customer_id,local_visit_date DESC);
CREATE INDEX visits_team_state_idx ON visits(team_id,state);
CREATE INDEX stock_movements_item_idx ON stock_movements(item_id,created_at DESC);

-- Critical production additions not represented by basic SQL:
-- 1. Row-level security / org scoping; application authorization to row/field/action.
-- 2. Immutable append-only triggers for ledger/audit, balanced journals via deferred trigger.
-- 3. Exclusion constraint or SERIALIZABLE/advisory lock for overlapping team times, travel buffers.
-- 4. Queue jobs, idempotent outbox, replay protection, data-retention policy, encrypted object storage.
-- 5. Data migrations to version and lock booked prices/contract obligations.
-- 6. Employee attendance and salary proration according to approved payroll calendar.
