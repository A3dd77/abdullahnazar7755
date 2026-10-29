create table if not exists public.pharmacy_accreditation_requests (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique,
  pharmacy_name text not null,
  pharmacist_name text not null,
  license_number text not null,
  email text not null,
  phone text not null,
  whatsapp text not null,
  city text not null,
  address text not null,
  notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  pharmacy_id uuid references public.pharmacies(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.pharmacy_accreditation_requests enable row level security;
revoke all on table public.pharmacy_accreditation_requests from anon, public;

drop policy if exists accreditation_requests_public_insert on public.pharmacy_accreditation_requests;
create policy accreditation_requests_public_insert
  on public.pharmacy_accreditation_requests for insert
  to anon, authenticated
  with check (status = 'pending' and pharmacy_id is null and approved_by is null and approved_at is null);

drop policy if exists accreditation_requests_admin_select on public.pharmacy_accreditation_requests;
create policy accreditation_requests_admin_select
  on public.pharmacy_accreditation_requests for select
  to authenticated using (public.is_admin());

drop policy if exists accreditation_requests_admin_update on public.pharmacy_accreditation_requests;
create policy accreditation_requests_admin_update
  on public.pharmacy_accreditation_requests for update
  to authenticated using (public.is_admin()) with check (public.is_admin());

create index if not exists pharmacy_accreditation_requests_status_created_idx
  on public.pharmacy_accreditation_requests (status, created_at desc);

create or replace function public.approve_pharmacy_accreditation_request(
  p_request_id uuid,
  p_credit_limit numeric
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.pharmacy_accreditation_requests%rowtype;
  v_pharmacy public.pharmacies%rowtype;
  v_customer_code text;
begin
  if not public.is_admin() then
    raise exception 'Only warehouse administrators can approve accreditation requests';
  end if;
  if p_credit_limit is null or p_credit_limit < 0 then
    raise exception 'Credit limit must be zero or greater';
  end if;

  select * into v_request
  from public.pharmacy_accreditation_requests
  where id = p_request_id
  for update;

  if not found then raise exception 'Accreditation request not found'; end if;
  if v_request.status <> 'pending' then raise exception 'Accreditation request is no longer pending'; end if;

  v_customer_code := 'NM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.pharmacies (
    name, customer_code, license_number, pharmacist_name, email, phone, whatsapp,
    address, city, status, approved_at, approved_by, sales_rep
  ) values (
    v_request.pharmacy_name, v_customer_code, v_request.license_number,
    v_request.pharmacist_name, v_request.email, v_request.phone, v_request.whatsapp,
    v_request.address, v_request.city, 'active', now(), auth.uid(), 'قسم الاعتماد المركزي'
  ) returning * into v_pharmacy;

  insert into public.credit_accounts (pharmacy_id, currency, credit_limit, current_balance, status)
  values (v_pharmacy.id, 'SYP', p_credit_limit, 0, 'active')
  on conflict (pharmacy_id) do update
    set credit_limit = excluded.credit_limit, updated_at = now();

  insert into public.credit_limit_history (
    pharmacy_id, old_limit, new_limit, reason_type, reason_text, changed_by
  ) values (
    v_pharmacy.id, 0, p_credit_limit, 'initial_approval',
    'السقف الائتماني عند اعتماد طلب الصيدلية', auth.uid()
  );

  update public.pharmacy_accreditation_requests
  set status = 'approved', pharmacy_id = v_pharmacy.id, approved_by = auth.uid(), approved_at = now()
  where id = v_request.id;

  return jsonb_build_object('id', v_pharmacy.id, 'customer_code', v_pharmacy.customer_code,
    'name', v_pharmacy.name, 'status', v_pharmacy.status);
end;
$$;

revoke all on function public.approve_pharmacy_accreditation_request(uuid, numeric) from public, anon;
grant execute on function public.approve_pharmacy_accreditation_request(uuid, numeric) to authenticated;
grant insert on public.pharmacy_accreditation_requests to anon, authenticated;
grant select, update on public.pharmacy_accreditation_requests to authenticated;
