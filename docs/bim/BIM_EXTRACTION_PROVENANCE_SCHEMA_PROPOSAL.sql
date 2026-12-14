-- BuildFlow BIM trusted extraction provenance extension
-- REVIEW ONLY: not a migration. Integrate into the reviewed BIM schema proposal,
-- generate a timestamped migration with the Supabase CLI, and apply only after
-- the Development/Production endpoint and migration-history gates are cleared.

-- Stable element identity remains unique within a model revision. This additional
-- scoped key lets measurement rows prove that their element belongs to the same
-- model version, organisation and project as the extraction run.
create unique index if not exists bim_elements_id_scope_version_uidx
  on public.bim_elements(id, organization_id, project_id, model_version_id);

create table if not exists public.bim_extraction_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  model_id uuid not null,
  model_version_id uuid not null,
  source_sha256 text not null check (source_sha256 ~ '^[0-9a-f]{64}$'),
  idempotency_key text not null check (length(trim(idempotency_key)) > 0),
  parser_name text not null,
  parser_version text not null,
  extraction_rules_version text not null,
  worker_version text,
  worker_identity text,
  status text not null default 'queued'
    check (status in ('queued','processing','completed','partial','failed')),
  requested_by uuid references auth.users(id) on delete set null,
  requested_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  total_elements integer not null default 0 check (total_elements >= 0),
  extracted_elements integer not null default 0 check (extracted_elements >= 0),
  skipped_elements integer not null default 0 check (skipped_elements >= 0),
  failed_elements integer not null default 0 check (failed_elements >= 0),
  is_partial boolean not null default false,
  warnings jsonb not null default '[]'::jsonb,
  unit_metadata jsonb not null default '{}'::jsonb,
  error_code text,
  created_at timestamptz not null default now(),
  unique (id, organization_id, project_id, model_version_id),
  unique (organization_id, model_version_id, idempotency_key),
  foreign key (model_version_id, model_id, organization_id, project_id)
    references public.bim_model_versions(id, model_id, organization_id, project_id)
    on delete restrict,
  foreign key (model_id, organization_id, project_id)
    references public.bim_models(id, organization_id, project_id)
    on delete cascade
);

create table if not exists public.bim_element_measurements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  model_version_id uuid not null,
  extraction_run_id uuid not null,
  element_id uuid not null,
  source_key text not null check (length(trim(source_key)) > 0),
  quantity_set text not null,
  quantity_name text not null,
  raw_value numeric(24,8) not null,
  raw_unit text,
  normalised_value numeric(24,8),
  normalised_unit text,
  normalisation_version text,
  measurement_basis text,
  warnings jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (extraction_run_id, source_key),
  foreign key (extraction_run_id, organization_id, project_id, model_version_id)
    references public.bim_extraction_runs(id, organization_id, project_id, model_version_id)
    on delete restrict,
  foreign key (element_id, organization_id, project_id, model_version_id)
    references public.bim_elements(id, organization_id, project_id, model_version_id)
    on delete restrict
);

create index if not exists bim_extraction_runs_version_created_idx
  on public.bim_extraction_runs(organization_id, model_version_id, created_at desc);
create index if not exists bim_extraction_runs_project_status_idx
  on public.bim_extraction_runs(organization_id, project_id, status);
create index if not exists bim_measurements_element_idx
  on public.bim_element_measurements(organization_id, project_id, element_id);
create index if not exists bim_measurements_run_idx
  on public.bim_element_measurements(extraction_run_id);

alter table public.bim_extraction_runs enable row level security;
alter table public.bim_element_measurements enable row level security;

revoke all on public.bim_extraction_runs, public.bim_element_measurements
  from anon, authenticated;
grant select on public.bim_extraction_runs, public.bim_element_measurements
  to authenticated;
grant all on public.bim_extraction_runs, public.bim_element_measurements
  to service_role;

drop policy if exists bim_extraction_runs_select on public.bim_extraction_runs;
create policy bim_extraction_runs_select
  on public.bim_extraction_runs for select to authenticated
  using (
    private.has_org_permission(organization_id, 'bim.view')
    and private.can_access_project(project_id)
  );

drop policy if exists bim_measurements_select on public.bim_element_measurements;
create policy bim_measurements_select
  on public.bim_element_measurements for select to authenticated
  using (
    private.has_org_permission(organization_id, 'bim.view')
    and private.can_access_project(project_id)
  );

-- No authenticated INSERT, UPDATE or DELETE policy is intentionally defined.
-- The trusted server worker owns run-state transitions and immutable measurement
-- inserts. Browser-supplied quantity previews must never write to these tables.
