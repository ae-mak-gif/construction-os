-- Store purchase request quantities as first-class data and issue purchase orders atomically.
-- This migration is intentionally committed for review; it has not been applied to BuildFlow Main.

alter table public.purchase_requests
  add column if not exists quantity numeric,
  add column if not exists unit text;

update public.purchase_requests
set quantity = coalesce(
  (regexp_match(coalesce(notes, ''), 'Quantity:\s*([0-9]+(?:\.[0-9]+)?)'))[1]::numeric,
  1
)
where quantity is null;

update public.purchase_requests
set unit = coalesce(
  nullif(btrim((regexp_match(coalesce(notes, ''), 'Quantity:\s*[0-9]+(?:\.[0-9]+)?\s+(.+)$'))[1]), ''),
  'pcs'
)
where unit is null;

alter table public.purchase_requests
  alter column quantity set default 1,
  alter column quantity set not null,
  alter column unit set default 'pcs',
  alter column unit set not null;

do $migration$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'purchase_requests_quantity_positive'
      and conrelid = 'public.purchase_requests'::regclass
  ) then
    alter table public.purchase_requests
      add constraint purchase_requests_quantity_positive check (quantity > 0);
  end if;
end
$migration$;

create or replace function private.create_purchase_order_from_request(
  target_organization_id uuid,
  target_purchase_request_id uuid,
  target_supplier_id uuid,
  target_po_number text,
  target_quantity numeric,
  target_unit text,
  target_unit_price numeric,
  target_expected_delivery_date date default null,
  target_boq_item_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  request_row public.purchase_requests%rowtype;
  new_order_id uuid;
  order_subtotal numeric;
  actor_id uuid := (select auth.uid());
begin
  if actor_id is null then
    raise exception 'Authentication is required to issue a purchase order'
      using errcode = '42501';
  end if;

  if not private.has_org_permission(target_organization_id, 'procurement.approve') then
    raise exception 'Procurement approval permission is required'
      using errcode = '42501';
  end if;

  if target_po_number is null or btrim(target_po_number) = '' then
    raise exception 'A purchase order number is required'
      using errcode = '22023';
  end if;

  if target_quantity is null or target_quantity <= 0 then
    raise exception 'Purchase order quantity must be greater than zero'
      using errcode = '22023';
  end if;

  if target_unit_price is null or target_unit_price < 0 then
    raise exception 'Purchase order unit price cannot be negative'
      using errcode = '22023';
  end if;

  if target_unit is null or btrim(target_unit) = '' then
    raise exception 'A purchase order unit is required'
      using errcode = '22023';
  end if;

  select *
  into request_row
  from public.purchase_requests
  where id = target_purchase_request_id
    and organization_id = target_organization_id
  for update;

  if not found then
    raise exception 'Purchase request was not found in this organisation'
      using errcode = 'P0002';
  end if;

  if request_row.status <> 'pending' then
    raise exception 'Only pending purchase requests can be approved and converted to a purchase order'
      using errcode = '23514';
  end if;

  if not exists (
    select 1
    from public.suppliers
    where id = target_supplier_id
      and organization_id = target_organization_id
      and status = 'active'
  ) then
    raise exception 'Select an active supplier from this organisation'
      using errcode = '23503';
  end if;

  if request_row.project_id is not null and not exists (
    select 1
    from public.projects
    where id = request_row.project_id
      and organization_id = target_organization_id
  ) then
    raise exception 'The purchase request project is outside this organisation'
      using errcode = '23503';
  end if;

  if target_boq_item_id is not null and not exists (
    select 1
    from public.boq_items
    where id = target_boq_item_id
      and organization_id = target_organization_id
      and project_id = request_row.project_id
  ) then
    raise exception 'The selected BOQ item must belong to the same organisation and project as the purchase request'
      using errcode = '23503';
  end if;

  order_subtotal := round(target_quantity * target_unit_price, 2);

  insert into public.purchase_orders (
    organization_id,
    project_id,
    supplier_id,
    purchase_request_id,
    po_number,
    status,
    order_date,
    expected_delivery_date,
    subtotal,
    tax_amount,
    total_amount,
    notes,
    created_by
  )
  values (
    target_organization_id,
    request_row.project_id,
    target_supplier_id,
    request_row.id,
    btrim(target_po_number),
    'draft',
    current_date,
    target_expected_delivery_date,
    order_subtotal,
    0,
    order_subtotal,
    'Created from purchase request ' || coalesce(request_row.request_number, request_row.id::text),
    actor_id
  )
  returning id into new_order_id;

  insert into public.purchase_order_items (
    organization_id,
    purchase_order_id,
    boq_item_id,
    description,
    quantity,
    unit,
    unit_price,
    total_price
  )
  values (
    target_organization_id,
    new_order_id,
    target_boq_item_id,
    coalesce(nullif(btrim(request_row.description), ''), 'Purchase request item'),
    target_quantity,
    btrim(target_unit),
    target_unit_price,
    order_subtotal
  );

  -- The existing approval-transition trigger independently verifies procurement.approve.
  update public.purchase_orders
  set status = 'ordered'
  where id = new_order_id
    and organization_id = target_organization_id;

  update public.purchase_requests
  set status = 'ordered'
  where id = request_row.id
    and organization_id = target_organization_id
    and status = 'pending';

  if not found then
    raise exception 'Purchase request changed before it could be converted'
      using errcode = '40001';
  end if;

  return jsonb_build_object(
    'purchase_order_id', new_order_id,
    'purchase_request_id', request_row.id,
    'po_number', btrim(target_po_number),
    'status', 'ordered'
  );
end;
$function$;

revoke all on function private.create_purchase_order_from_request(
  uuid, uuid, uuid, text, numeric, text, numeric, date, uuid
) from public, anon;
grant execute on function private.create_purchase_order_from_request(
  uuid, uuid, uuid, text, numeric, text, numeric, date, uuid
) to authenticated;

create or replace function public.create_purchase_order_from_request(
  target_organization_id uuid,
  target_purchase_request_id uuid,
  target_supplier_id uuid,
  target_po_number text,
  target_quantity numeric,
  target_unit text,
  target_unit_price numeric,
  target_expected_delivery_date date default null,
  target_boq_item_id uuid default null
)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.create_purchase_order_from_request(
    target_organization_id,
    target_purchase_request_id,
    target_supplier_id,
    target_po_number,
    target_quantity,
    target_unit,
    target_unit_price,
    target_expected_delivery_date,
    target_boq_item_id
  );
$function$;

revoke all on function public.create_purchase_order_from_request(
  uuid, uuid, uuid, text, numeric, text, numeric, date, uuid
) from public, anon;
grant execute on function public.create_purchase_order_from_request(
  uuid, uuid, uuid, text, numeric, text, numeric, date, uuid
) to authenticated;
