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


-- Authenticated request queue. Clients may request processing but cannot create
-- extraction runs, set source hashes, write measurements or claim jobs.
create table if not exists public.bim_extraction_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  model_id uuid not null,
  model_version_id uuid not null,
  requested_by uuid references auth.users(id) on delete set null,
  idempotency_key text not null check (length(trim(idempotency_key)) between 1 and 160),
  status text not null default 'queued'
    check (status in ('queued','processing','completed','failed')),
  requested_at timestamptz not null default now(),
  claimed_at timestamptz,
  completed_at timestamptz,
  extraction_run_id uuid,
  error_code text,
  unique (id, organization_id, project_id, model_version_id),
  unique (organization_id, model_version_id, idempotency_key),
  foreign key (model_version_id, model_id, organization_id, project_id)
    references public.bim_model_versions(id, model_id, organization_id, project_id)
    on delete restrict,
  foreign key (model_id, organization_id, project_id)
    references public.bim_models(id, organization_id, project_id)
    on delete cascade,
  foreign key (extraction_run_id, organization_id, project_id, model_version_id)
    references public.bim_extraction_runs(id, organization_id, project_id, model_version_id)
    on delete restrict
);

create index if not exists bim_extraction_requests_queue_idx
  on public.bim_extraction_requests(status, requested_at)
  where status in ('queued','processing');
alter table public.bim_extraction_requests enable row level security;
revoke all on public.bim_extraction_requests from anon, authenticated;
grant select on public.bim_extraction_requests to authenticated;
grant all on public.bim_extraction_requests to service_role;

create policy bim_extraction_requests_select
  on public.bim_extraction_requests for select to authenticated
  using (
    private.has_org_permission(organization_id, 'bim.view')
    and private.can_access_project(project_id)
  );

create or replace function public.request_bim_extraction(
  p_model_version_id uuid,
  p_idempotency_key text
) returns uuid
language plpgsql
security definer
set search_path = public, private, auth
as $$
declare
  v_version public.bim_model_versions%rowtype;
  v_request_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;
  if p_idempotency_key is null or length(trim(p_idempotency_key)) not between 1 and 160 then
    raise exception 'A valid idempotency key is required.' using errcode = '22023';
  end if;

  select * into v_version
  from public.bim_model_versions
  where id = p_model_version_id
  for share;

  if not found
    or not private.has_org_permission(v_version.organization_id, 'bim.upload')
    or not private.can_access_project(v_version.project_id) then
    raise exception 'The model revision is unavailable for processing.' using errcode = '42501';
  end if;
  if v_version.status <> 'uploaded' then
    raise exception 'Only a completed source upload can be processed.' using errcode = '23514';
  end if;

  insert into public.bim_extraction_requests (
    organization_id, project_id, model_id, model_version_id,
    requested_by, idempotency_key
  ) values (
    v_version.organization_id, v_version.project_id, v_version.model_id,
    v_version.id, auth.uid(), trim(p_idempotency_key)
  )
  on conflict (organization_id, model_version_id, idempotency_key) do nothing;

  select id into v_request_id
  from public.bim_extraction_requests
  where organization_id = v_version.organization_id
    and model_version_id = v_version.id
    and idempotency_key = trim(p_idempotency_key);

  return v_request_id;
end;
$$;

revoke all on function public.request_bim_extraction(uuid, text) from public, anon;
grant execute on function public.request_bim_extraction(uuid, text) to authenticated;

-- Service-role-only atomic queue claim. A worker must still hash and validate the
-- immutable IFC object before creating an extraction run or saving any measurements.
create or replace function private.claim_next_bim_extraction_request()
returns setof public.bim_extraction_requests
language sql
security definer
set search_path = public, private
as $$
  update public.bim_extraction_requests r
  set status = 'processing', claimed_at = now()
  where r.id = (
    select q.id
    from public.bim_extraction_requests q
    where q.status = 'queued'
    order by q.requested_at, q.id
    for update skip locked
    limit 1
  )
  returning r.*;
$$;

revoke all on function private.claim_next_bim_extraction_request() from public, anon, authenticated;
grant execute on function private.claim_next_bim_extraction_request() to service_role;

-- A commercial approval is a separate, explicit action. This RPC writes only the
-- mapping decision and approver audit fields; it never changes the authoritative BOQ.
create or replace function public.approve_bim_boq_link(
  p_link_id uuid,
  p_notes text default null
) returns public.bim_element_boq_links
language plpgsql
security definer
set search_path = public, private, auth
as $$
declare
  v_link public.bim_element_boq_links%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  select * into v_link
  from public.bim_element_boq_links
  where id = p_link_id
  for update;

  if not found
    or not private.has_org_permission(v_link.organization_id, 'bim.commercial')
    or not private.has_org_permission(v_link.organization_id, 'boq.view')
    or not private.can_access_project(v_link.project_id) then
    raise exception 'The mapping is unavailable for approval.' using errcode = '42501';
  end if;
  if v_link.mapping_status not in ('suggested','under_review') then
    raise exception 'Only a suggested or reviewed mapping can be approved.' using errcode = '23514';
  end if;

  update public.bim_element_boq_links
  set mapping_status = 'approved',
      approved_by = auth.uid(),
      notes = coalesce(nullif(trim(p_notes), ''), notes)
  where id = p_link_id
  returning * into v_link;

  return v_link;
end;
$$;

revoke all on function public.approve_bim_boq_link(uuid, text) from public, anon;
grant execute on function public.approve_bim_boq_link(uuid, text) to authenticated;
