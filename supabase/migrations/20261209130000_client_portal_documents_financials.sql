-- Client portal: approved project documents and client-facing invoice summaries.
-- Internal finance records remain excluded. Apply through the normal reviewed migration process.

-- Keep the existing project-list RPC from returning contract value to external clients.
-- The approved client finance scope is limited to issued invoices and received-payment balances.
create or replace function private.get_client_portal_projects()
returns table (
  project_id uuid,
  project_name text,
  project_code text,
  description text,
  location text,
  project_status text,
  health_status text,
  start_date date,
  expected_completion_date date,
  progress_percent numeric,
  contract_value numeric,
  can_view_progress boolean,
  can_view_updates boolean,
  can_view_documents boolean,
  can_view_financials boolean
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    p.id,
    p.name,
    p.project_code,
    p.description,
    p.location,
    case when s.can_view_progress then p.status else null end,
    case when s.can_view_progress then p.health_status else null end,
    case when s.can_view_progress then p.start_date else null end,
    case when s.can_view_progress then p.expected_completion_date else null end,
    case when s.can_view_progress then p.progress_percent else null end,
    null::numeric as contract_value,
    s.can_view_progress,
    s.can_view_updates,
    s.can_view_documents,
    s.can_view_financials
  from public.client_project_shares s
  join public.client_portal_access a
    on a.organization_id = s.organization_id
   and a.client_id = s.client_id
  join public.clients c
    on c.id = s.client_id
   and c.organization_id = s.organization_id
  join public.projects p
    on p.id = s.project_id
   and p.organization_id = s.organization_id
  where a.user_id = (select auth.uid())
    and a.status = 'active'
    and c.status = 'active'
    and s.status = 'active'
    and p.client_id = s.client_id;
$function$;

create or replace function public.get_client_portal_documents(target_project_id uuid)
returns table (
  document_id uuid,
  name text,
  description text,
  document_number text,
  document_category text,
  revision text,
  issued_at date,
  file_path text,
  file_type text
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    d.id,
    d.name,
    d.description,
    d.document_number,
    d.document_category,
    d.revision,
    d.issued_at,
    d.file_path,
    d.file_type
  from public.project_documents d
  join public.projects p
    on p.id = d.project_id
   and p.organization_id = d.organization_id
  join public.client_project_shares s
    on s.project_id = p.id
   and s.organization_id = p.organization_id
   and s.client_id = p.client_id
  join public.client_portal_access a
    on a.organization_id = s.organization_id
   and a.client_id = s.client_id
  join public.clients c
    on c.id = s.client_id
   and c.organization_id = s.organization_id
  where d.project_id = target_project_id
    and d.is_client_shared = true
    and d.document_status = 'approved'
    and s.can_view_documents = true
    and s.status = 'active'
    and a.status = 'active'
    and a.user_id = (select auth.uid())
    and c.status = 'active';
$function$;

revoke all on function public.get_client_portal_documents(uuid) from public;
grant execute on function public.get_client_portal_documents(uuid) to authenticated;

create or replace function public.get_client_portal_financials(target_project_id uuid)
returns table (
  invoice_id uuid,
  invoice_number text,
  status text,
  issue_date date,
  due_date date,
  total_amount numeric,
  paid_amount numeric,
  balance_due numeric,
  currency text
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    i.id,
    i.invoice_number,
    i.status,
    i.issue_date,
    i.due_date,
    i.total_amount,
    coalesce((
      select sum(pay.amount)
      from public.payments pay
      where pay.invoice_id = i.id
        and pay.organization_id = i.organization_id
        and pay.status = 'received'
    ), 0)::numeric as paid_amount,
    greatest(i.total_amount - coalesce((
      select sum(pay.amount)
      from public.payments pay
      where pay.invoice_id = i.id
        and pay.organization_id = i.organization_id
        and pay.status = 'received'
    ), 0), 0)::numeric as balance_due,
    coalesce(o.currency, 'USD')
  from public.invoices i
  join public.projects p
    on p.id = i.project_id
   and p.organization_id = i.organization_id
  join public.organizations o
    on o.id = i.organization_id
  join public.client_project_shares s
    on s.project_id = p.id
   and s.organization_id = p.organization_id
   and s.client_id = p.client_id
  join public.client_portal_access a
    on a.organization_id = s.organization_id
   and a.client_id = s.client_id
  join public.clients c
    on c.id = s.client_id
   and c.organization_id = s.organization_id
  where i.project_id = target_project_id
    and i.client_id = s.client_id
    and i.status in ('sent', 'partially_paid', 'paid', 'overdue')
    and s.can_view_financials = true
    and s.status = 'active'
    and a.status = 'active'
    and a.user_id = (select auth.uid())
    and c.status = 'active';
$function$;

revoke all on function public.get_client_portal_financials(uuid) from public;
grant execute on function public.get_client_portal_financials(uuid) to authenticated;

create or replace function private.client_can_download_project_document(target_document_id uuid, target_object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.project_documents d
    join public.projects p
      on p.id = d.project_id
     and p.organization_id = d.organization_id
    join public.client_project_shares s
      on s.project_id = p.id
     and s.organization_id = p.organization_id
     and s.client_id = p.client_id
    join public.client_portal_access a
      on a.organization_id = s.organization_id
     and a.client_id = s.client_id
    join public.clients cl
      on cl.id = s.client_id
     and cl.organization_id = s.organization_id
    where d.id = target_document_id
      and d.id = (storage.foldername(target_object_name))[3]::uuid
      and d.project_id = (storage.foldername(target_object_name))[2]::uuid
      and d.organization_id = (storage.foldername(target_object_name))[1]::uuid
      and d.file_path = target_object_name
      and d.is_client_shared = true
      and d.document_status = 'approved'
      and s.can_view_documents = true
      and s.status = 'active'
      and a.status = 'active'
      and a.user_id = (select auth.uid())
      and cl.status = 'active'
  );
$function$;

revoke all on function private.client_can_download_project_document(uuid, text) from public;
grant execute on function private.client_can_download_project_document(uuid, text) to authenticated;

drop policy if exists project_documents_storage_client_select on storage.objects;
create policy project_documents_storage_client_select
on storage.objects
for select
to authenticated
using (
  bucket_id = 'project-documents'
  and array_length(storage.foldername(name), 1) >= 3
  and private.client_can_download_project_document(
    (storage.foldername(objects.name))[3]::uuid,
    objects.name
  )
);
