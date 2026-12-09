-- Keep privileged row filtering in the non-exposed private schema.
-- Public PostgREST RPCs are invoker wrappers and cannot be called by anon.
-- Applied to BuildFlow Main on 2026-12-09 as migration version 20261209122504.

alter function public.get_client_portal_documents(uuid) set schema private;
alter function public.get_client_portal_financials(uuid) set schema private;

revoke all on function private.get_client_portal_documents(uuid) from public, anon;
grant execute on function private.get_client_portal_documents(uuid) to authenticated, service_role;

revoke all on function private.get_client_portal_financials(uuid) from public, anon;
grant execute on function private.get_client_portal_financials(uuid) to authenticated, service_role;

create or replace function public.get_client_portal_documents(target_project_id uuid)
returns table (
  document_id uuid, name text, description text, document_number text, document_category text,
  revision text, issued_at date, file_path text, file_type text
)
language sql stable security invoker set search_path = ''
as $function$
  select * from private.get_client_portal_documents(target_project_id);
$function$;
revoke all on function public.get_client_portal_documents(uuid) from public, anon;
grant execute on function public.get_client_portal_documents(uuid) to authenticated, service_role;

create or replace function public.get_client_portal_financials(target_project_id uuid)
returns table (
  invoice_id uuid, invoice_number text, status text, issue_date date, due_date date,
  total_amount numeric, paid_amount numeric, balance_due numeric, currency text
)
language sql stable security invoker set search_path = ''
as $function$
  select * from private.get_client_portal_financials(target_project_id);
$function$;
revoke all on function public.get_client_portal_financials(uuid) from public, anon;
grant execute on function public.get_client_portal_financials(uuid) to authenticated, service_role;