-- BuildFlow BIM schema proposal
-- REVIEW ONLY: do not execute until a timestamped Supabase migration is generated
-- with the Supabase CLI and the user approves the target environment.
-- Existing project-document storage policies are not modified.

create table if not exists public.bim_models (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid not null,
  model_name text not null,
  model_code text,
  discipline text not null check (discipline in ('architectural','structural','mechanical','electrical','plumbing','civil','federated','other')),
  source_application text,
  status text not null default 'active' check (status in ('active','archived')),
  current_version_id uuid,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id, project_id),
  foreign key (project_id, organization_id) references public.projects(id, organization_id) on delete cascade
);

create table if not exists public.bim_model_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  model_id uuid not null,
  version_number text not null,
  original_filename text not null,
  storage_path text not null unique,
  preview_storage_path text,
  mime_type text,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 52428800),
  ifc_schema text,
  status text not null default 'uploading' check (status in ('uploading','uploaded','upload_failed','archived')),
  processing_status text not null default 'not_started' check (processing_status in ('not_started','queued','processing','ready','failed')),
  element_count integer,
  processing_error text,
  uploaded_by uuid references auth.users(id) on delete set null default auth.uid(),
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id, project_id),
  unique (id, model_id, organization_id, project_id),
  unique (model_id, version_number),
  foreign key (model_id, organization_id, project_id) references public.bim_models(id, organization_id, project_id) on delete cascade
);

alter table public.bim_models drop constraint if exists bim_models_current_version_fk;
alter table public.bim_models add constraint bim_models_current_version_fk
  foreign key (current_version_id, id, organization_id, project_id)
  references public.bim_model_versions(id, model_id, organization_id, project_id)
  deferrable initially deferred;

create table if not exists public.bim_elements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  model_version_id uuid not null,
  ifc_global_id text not null,
  ifc_class text not null,
  name text,
  description text,
  object_type text,
  storey_name text,
  properties jsonb not null default '{}'::jsonb,
  quantities jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (id, organization_id, project_id),
  unique (model_version_id, ifc_global_id),
  foreign key (model_version_id, organization_id, project_id)
    references public.bim_model_versions(id, organization_id, project_id) on delete cascade
);

create table if not exists public.bim_issues (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  model_id uuid not null,
  model_version_id uuid,
  issue_type text not null default 'design_query' check (issue_type in ('design_query','clash','coordination','rfi','other')),
  title text not null,
  description text,
  severity text not null default 'medium' check (severity in ('low','medium','high','critical')),
  status text not null default 'open' check (status in ('open','in_review','resolved','closed')),
  element_global_ids text[] not null default '{}',
  viewpoint jsonb not null default '{}'::jsonb,
  bcf_topic_guid text,
  external_author text,
  external_created_at timestamptz,
  external_assignee text,
  assigned_to uuid references auth.users(id) on delete set null,
  due_date date,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  resolved_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id, project_id),
  foreign key (model_id, organization_id, project_id)
    references public.bim_models(id, organization_id, project_id) on delete cascade,
  foreign key (model_version_id, model_id, organization_id, project_id)
    references public.bim_model_versions(id, model_id, organization_id, project_id) on delete restrict
);

create table if not exists public.bim_issue_comments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  issue_id uuid not null,
  comment_text text not null check (length(trim(comment_text)) > 0),
  bcf_comment_guid text,
  external_author text,
  external_created_at timestamptz,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  foreign key (issue_id, organization_id, project_id)
    references public.bim_issues(id, organization_id, project_id) on delete cascade
);

create unique index if not exists boq_items_id_org_project_bim_uidx
  on public.boq_items(id, organization_id, project_id);

create table if not exists public.bim_element_boq_links (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  element_id uuid not null,
  boq_item_id uuid not null,
  mapping_status text not null default 'suggested' check (mapping_status in ('suggested','under_review','approved','rejected')),
  quantity_basis text,
  mapped_quantity numeric(18,4),
  notes text,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  approved_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (element_id, organization_id, project_id)
    references public.bim_elements(id, organization_id, project_id) on delete cascade,
  foreign key (boq_item_id, organization_id, project_id)
    references public.boq_items(id, organization_id, project_id) on delete restrict,
  unique (element_id, boq_item_id)
);

create unique index if not exists schedule_activities_id_org_project_bim_uidx
  on public.schedule_activities(id, organization_id, project_id);

create table if not exists public.bim_element_schedule_links (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  element_id uuid not null,
  schedule_activity_id uuid not null,
  relationship_type text not null default 'constructs' check (relationship_type in ('constructs','installs','inspects','other')),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  foreign key (element_id, organization_id, project_id)
    references public.bim_elements(id, organization_id, project_id) on delete cascade,
  foreign key (schedule_activity_id, organization_id, project_id)
    references public.schedule_activities(id, organization_id, project_id) on delete restrict,
  unique (element_id, schedule_activity_id)
);

create table if not exists public.bim_progress_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  element_id uuid not null,
  as_of_date date not null default current_date,
  planned_progress numeric(5,2) not null default 0 check (planned_progress between 0 and 100),
  actual_progress numeric(5,2) not null default 0 check (actual_progress between 0 and 100),
  quantity_installed numeric(18,4),
  notes text,
  recorded_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (element_id, as_of_date),
  foreign key (element_id, organization_id, project_id)
    references public.bim_elements(id, organization_id, project_id) on delete cascade
);

create index if not exists bim_models_org_project_idx on public.bim_models(organization_id, project_id);
create index if not exists bim_versions_model_created_idx on public.bim_model_versions(model_id, created_at desc);
create index if not exists bim_elements_version_class_idx on public.bim_elements(model_version_id, ifc_class);
create index if not exists bim_issues_project_status_idx on public.bim_issues(organization_id, project_id, status);
create unique index if not exists bim_issues_bcf_topic_uidx on public.bim_issues(organization_id, project_id, bcf_topic_guid) where bcf_topic_guid is not null;
create index if not exists bim_issue_comments_issue_created_idx on public.bim_issue_comments(issue_id, created_at);
create unique index if not exists bim_issue_comments_bcf_uidx on public.bim_issue_comments(issue_id, bcf_comment_guid) where bcf_comment_guid is not null;
create index if not exists bim_boq_links_project_item_idx on public.bim_element_boq_links(organization_id, project_id, boq_item_id);
create index if not exists bim_schedule_links_project_activity_idx on public.bim_element_schedule_links(organization_id, project_id, schedule_activity_id);
create index if not exists bim_progress_project_date_idx on public.bim_progress_records(organization_id, project_id, as_of_date desc);

insert into private.permission_catalog (permission_key, module_key, description)
values
  ('bim.view', 'bim', 'View project BIM models, revisions, elements and approved links'),
  ('bim.manage', 'bim', 'Register, administer and archive project BIM models'),
  ('bim.upload', 'bim', 'Upload immutable IFC source revisions and save approved derivatives'),
  ('bim.coordinate', 'bim', 'Create and update model-linked design coordination issues and comments'),
  ('bim.commercial', 'bim', 'Review and approve model-to-BOQ quantity mappings'),
  ('bim.progress', 'bim', 'Record model-linked planned and actual construction progress')
on conflict (permission_key) do nothing;

insert into private.role_permissions (organization_id, role_id, permission_key, allowed)
select r.organization_id, r.id, p.permission_key,
  case lower(r.name)
    when 'admin' then true
    when 'organisation admin' then true
    when 'project manager' then true
    when 'site manager' then p.permission_key in ('bim.view','bim.coordinate','bim.progress')
    when 'finance user' then p.permission_key in ('bim.view','bim.commercial')
    else false
  end
from public.roles r
cross join (values ('bim.view'),('bim.manage'),('bim.upload'),('bim.coordinate'),('bim.commercial'),('bim.progress')) as p(permission_key)
on conflict (role_id, permission_key) do nothing;

alter table public.bim_models enable row level security;
alter table public.bim_model_versions enable row level security;
alter table public.bim_elements enable row level security;
alter table public.bim_issues enable row level security;
alter table public.bim_issue_comments enable row level security;
alter table public.bim_element_boq_links enable row level security;
alter table public.bim_element_schedule_links enable row level security;
alter table public.bim_progress_records enable row level security;

revoke all on public.bim_models, public.bim_model_versions, public.bim_elements,
  public.bim_issues, public.bim_issue_comments, public.bim_element_boq_links,
  public.bim_element_schedule_links, public.bim_progress_records from anon, authenticated;

grant select on public.bim_models, public.bim_model_versions, public.bim_elements,
  public.bim_issues, public.bim_issue_comments, public.bim_element_boq_links,
  public.bim_element_schedule_links, public.bim_progress_records to authenticated;

grant insert on public.bim_models, public.bim_model_versions, public.bim_issues,
  public.bim_issue_comments, public.bim_element_boq_links,
  public.bim_element_schedule_links, public.bim_progress_records to authenticated;

-- Column-level updates preserve immutable tenant, project, model, source-file and author fields.
grant update (current_version_id) on public.bim_models to authenticated;
-- The uploader may finish the original source-upload state transition only.
grant update (status) on public.bim_model_versions to authenticated;
-- No authenticated update grant for processing state or derivative paths.
-- A trusted server worker (service_role) owns these transitions.
grant update (issue_type, title, description, severity, status, element_global_ids, viewpoint,
  bcf_topic_guid, due_date, external_author, external_created_at, external_assignee)
  on public.bim_issues to authenticated;
grant update (mapping_status, quantity_basis, mapped_quantity, notes)
  on public.bim_element_boq_links to authenticated;
-- approved_by is set only by a trusted approval RPC, never by a browser client.
grant update (planned_progress, actual_progress, quantity_installed, notes)
  on public.bim_progress_records to authenticated;

create policy bim_models_select on public.bim_models for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.can_access_project(project_id));
create policy bim_models_insert on public.bim_models for insert to authenticated
with check (private.has_org_permission(organization_id,'bim.manage') and private.can_access_project(project_id) and created_by = (select auth.uid()));
create policy bim_models_update on public.bim_models for update to authenticated
using (private.has_org_permission(organization_id,'bim.manage') and private.can_access_project(project_id))
with check (private.has_org_permission(organization_id,'bim.manage') and private.can_access_project(project_id));
create policy bim_models_delete on public.bim_models for delete to authenticated
using (private.has_org_permission(organization_id,'bim.manage') and private.can_access_project(project_id));

create policy bim_versions_select on public.bim_model_versions for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.can_access_project(project_id));
create policy bim_versions_insert on public.bim_model_versions for insert to authenticated
with check (private.has_org_permission(organization_id,'bim.upload') and private.can_access_project(project_id)
  and uploaded_by = (select auth.uid()) and status = 'uploading'
  and processing_status = 'not_started' and preview_storage_path is null);
drop policy if exists bim_versions_update on public.bim_model_versions;
drop policy if exists bim_versions_process_update on public.bim_model_versions;

-- Only the original uploader can complete/fail the initial source upload.
-- Processing state, errors, timestamps and derivative paths are service-role only.
create policy bim_versions_upload_finish on public.bim_model_versions for update to authenticated
using (private.has_org_permission(organization_id,'bim.upload') and private.can_access_project(project_id)
  and uploaded_by = (select auth.uid()) and status = 'uploading')
with check (private.has_org_permission(organization_id,'bim.upload') and private.can_access_project(project_id)
  and uploaded_by = (select auth.uid()) and status in ('uploaded','upload_failed')
  and processing_status = 'not_started' and preview_storage_path is null
  and processed_at is null and processing_error is null);

create policy bim_elements_select on public.bim_elements for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.can_access_project(project_id));

create policy bim_issues_select on public.bim_issues for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.can_access_project(project_id));
create policy bim_issues_insert on public.bim_issues for insert to authenticated
with check (private.has_org_permission(organization_id,'bim.coordinate') and private.can_access_project(project_id) and created_by = (select auth.uid()));
create policy bim_issues_update on public.bim_issues for update to authenticated
using (private.has_org_permission(organization_id,'bim.coordinate') and private.can_access_project(project_id))
with check (private.has_org_permission(organization_id,'bim.coordinate') and private.can_access_project(project_id));

create policy bim_issue_comments_select on public.bim_issue_comments for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.can_access_project(project_id));
create policy bim_issue_comments_insert on public.bim_issue_comments for insert to authenticated
with check (private.has_org_permission(organization_id,'bim.coordinate') and private.can_access_project(project_id) and created_by = (select auth.uid()));

create policy bim_boq_links_select on public.bim_element_boq_links for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.has_org_permission(organization_id,'boq.view') and private.can_access_project(project_id)
  and exists (select 1 from public.boq_items b where b.id = boq_item_id and b.organization_id = organization_id and b.project_id = project_id));
create policy bim_boq_links_insert on public.bim_element_boq_links for insert to authenticated
with check (private.has_org_permission(organization_id,'bim.commercial') and private.has_org_permission(organization_id,'boq.view') and private.can_access_project(project_id)
  and created_by = (select auth.uid()) and approved_by is null
  and mapping_status in ('suggested','under_review')
  and exists (select 1 from public.boq_items b where b.id = boq_item_id and b.organization_id = organization_id and b.project_id = project_id));
-- Approved mappings are immutable to authenticated clients. A dedicated approval RPC
-- validates approver authority and sets approved_by atomically.
create policy bim_boq_links_update on public.bim_element_boq_links for update to authenticated
using (private.has_org_permission(organization_id,'bim.commercial') and private.has_org_permission(organization_id,'boq.view') and private.can_access_project(project_id) and mapping_status <> 'approved')
with check (private.has_org_permission(organization_id,'bim.commercial') and private.has_org_permission(organization_id,'boq.view') and private.can_access_project(project_id)
  and approved_by is null and mapping_status in ('suggested','under_review','rejected')
  and exists (select 1 from public.boq_items b where b.id = boq_item_id and b.organization_id = organization_id and b.project_id = project_id));

create policy bim_schedule_links_select on public.bim_element_schedule_links for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.has_org_permission(organization_id,'schedule.view') and private.can_access_project(project_id)
  and exists (select 1 from public.schedule_activities a where a.id = schedule_activity_id and a.organization_id = organization_id and a.project_id = project_id));
create policy bim_schedule_links_insert on public.bim_element_schedule_links for insert to authenticated
with check (private.has_org_permission(organization_id,'bim.manage') and private.has_org_permission(organization_id,'schedule.view') and private.can_access_project(project_id)
  and created_by = (select auth.uid())
  and exists (select 1 from public.schedule_activities a where a.id = schedule_activity_id and a.organization_id = organization_id and a.project_id = project_id));

create policy bim_progress_select on public.bim_progress_records for select to authenticated
using (private.has_org_permission(organization_id,'bim.view') and private.can_access_project(project_id));
create policy bim_progress_insert on public.bim_progress_records for insert to authenticated
with check (private.has_org_permission(organization_id,'bim.progress') and private.can_access_project(project_id) and recorded_by = (select auth.uid()));
create policy bim_progress_update on public.bim_progress_records for update to authenticated
using (private.has_org_permission(organization_id,'bim.progress') and private.can_access_project(project_id))
with check (private.has_org_permission(organization_id,'bim.progress') and private.can_access_project(project_id));

create trigger bim_models_set_updated_at before update on public.bim_models
for each row execute function public.set_updated_at();
create trigger bim_versions_set_updated_at before update on public.bim_model_versions
for each row execute function public.set_updated_at();
create trigger bim_issues_set_updated_at before update on public.bim_issues
for each row execute function public.set_updated_at();
create trigger bim_boq_links_set_updated_at before update on public.bim_element_boq_links
for each row execute function public.set_updated_at();

create trigger bim_models_business_audit after insert or update or delete on public.bim_models
for each row execute function private.capture_business_audit_event();
create trigger bim_versions_business_audit after insert or update or delete on public.bim_model_versions
for each row execute function private.capture_business_audit_event();
create trigger bim_elements_business_audit after insert or update or delete on public.bim_elements
for each row execute function private.capture_business_audit_event();
create trigger bim_issues_business_audit after insert or update or delete on public.bim_issues
for each row execute function private.capture_business_audit_event();
create trigger bim_issue_comments_business_audit after insert or update or delete on public.bim_issue_comments
for each row execute function private.capture_business_audit_event();
create trigger bim_boq_links_business_audit after insert or update or delete on public.bim_element_boq_links
for each row execute function private.capture_business_audit_event();
create trigger bim_schedule_links_business_audit after insert or update or delete on public.bim_element_schedule_links
for each row execute function private.capture_business_audit_event();
create trigger bim_progress_business_audit after insert or update or delete on public.bim_progress_records
for each row execute function private.capture_business_audit_event();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bim-models','bim-models',false,52428800,array['application/octet-stream','application/x-step','text/plain','model/ifc','application/ifc'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy bim_models_storage_select on storage.objects for select to authenticated
using (bucket_id = 'bim-models' and array_length(storage.foldername(name),1) = 4
  and private.has_org_permission(((storage.foldername(name))[1])::uuid,'bim.view')
  and private.can_access_project(((storage.foldername(name))[2])::uuid)
  and exists (select 1 from public.bim_model_versions v
    where v.organization_id = ((storage.foldername(name))[1])::uuid
      and v.project_id = ((storage.foldername(name))[2])::uuid
      and v.model_id = ((storage.foldername(name))[3])::uuid
      and v.id = ((storage.foldername(name))[4])::uuid
      and (v.storage_path = name or v.preview_storage_path = name)));

create policy bim_models_storage_insert on storage.objects for insert to authenticated
with check (bucket_id = 'bim-models' and array_length(storage.foldername(name),1) = 4
  and private.has_org_permission(((storage.foldername(name))[1])::uuid,'bim.upload')
  and private.can_access_project(((storage.foldername(name))[2])::uuid)
  and exists (select 1 from public.bim_model_versions v
    where v.organization_id = ((storage.foldername(name))[1])::uuid
      and v.project_id = ((storage.foldername(name))[2])::uuid
      and v.model_id = ((storage.foldername(name))[3])::uuid
      and v.id = ((storage.foldername(name))[4])::uuid
      and v.storage_path = name
      and v.uploaded_by = (select auth.uid())
      and v.status = 'uploading'));
-- No authenticated derivative upload policy. The trusted processor writes
-- preview artifacts with service_role after verifying source hash and provenance.

-- No authenticated delete policy: original IFC and derived revision artifacts are immutable.

-- No anon access. No public bucket. No storage upsert/update policy.
