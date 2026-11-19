create table if not exists public.pharmacy_notifications (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  order_number text,
  title text not null,
  message text not null,
  type text not null default 'general',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists pharmacy_notifications_pharmacy_created_idx
  on public.pharmacy_notifications (pharmacy_id, created_at desc);

alter table public.pharmacy_notifications enable row level security;

drop policy if exists "Pharmacies can read their own notifications" on public.pharmacy_notifications;
create policy "Pharmacies can read their own notifications"
  on public.pharmacy_notifications for select to authenticated
  using (exists (select 1 from public.pharmacies p where p.id = pharmacy_id and p.profile_id = auth.uid()));

drop policy if exists "Pharmacies can mark their own notifications read" on public.pharmacy_notifications;
create policy "Pharmacies can mark their own notifications read"
  on public.pharmacy_notifications for update to authenticated
  using (exists (select 1 from public.pharmacies p where p.id = pharmacy_id and p.profile_id = auth.uid()))
  with check (exists (select 1 from public.pharmacies p where p.id = pharmacy_id and p.profile_id = auth.uid()));

drop policy if exists "Pharmacies can delete their own notifications" on public.pharmacy_notifications;
create policy "Pharmacies can delete their own notifications"
  on public.pharmacy_notifications for delete to authenticated
  using (exists (select 1 from public.pharmacies p where p.id = pharmacy_id and p.profile_id = auth.uid()));

grant select, update, delete on public.pharmacy_notifications to authenticated;

create or replace function public.notify_pharmacy_order_status_change()
returns trigger language plpgsql security definer set search_path = public
as $$
declare v_title text; v_message text; v_type text;
begin
  if new.status is not distinct from old.status then return new; end if;
  v_title := case new.status
    when 'approved' then 'تم اعتماد الطلبية'
    when 'rejected' then 'تم رفض الطلبية'
    when 'processing' then 'بدأ تجهيز الطلبية'
    when 'ready' then 'الطلبية جاهزة للتسليم'
    when 'out_for_delivery' then 'الطلبية خرجت للتوصيل'
    when 'delivered' then 'تم تسليم الطلبية'
    when 'cancelled' then 'تم إلغاء الطلبية'
    else 'تم تحديث حالة الطلبية' end;
  v_message := case new.status
    when 'approved' then 'وافق المستودع على طلبك رقم ' || new.order_number || '.'
    when 'rejected' then 'قام المستودع برفض الطلبية رقم ' || new.order_number || '.'
    when 'processing' then 'بدأ المستودع بتجهيز الطلبية رقم ' || new.order_number || '.'
    when 'ready' then 'أصبحت الطلبية رقم ' || new.order_number || ' جاهزة للتسليم.'
    when 'out_for_delivery' then 'خرجت الطلبية رقم ' || new.order_number || ' للتوصيل.'
    when 'delivered' then 'تم تسليم الطلبية رقم ' || new.order_number || '.'
    when 'cancelled' then 'تم إلغاء الطلبية رقم ' || new.order_number || '.'
    else 'تم تحديث حالة الطلبية رقم ' || new.order_number || ' إلى ' || new.status || '.' end;
  v_type := case new.status
    when 'approved' then 'order_approved'
    when 'rejected' then 'order_rejected'
    when 'processing' then 'order_processing'
    when 'ready' then 'order_dispatched'
    when 'out_for_delivery' then 'order_dispatched'
    when 'delivered' then 'order_delivered'
    else 'general' end;
  insert into public.pharmacy_notifications (pharmacy_id, order_number, title, message, type)
  values (new.pharmacy_id, new.order_number, v_title, v_message, v_type);
  return new;
end;
$$;

drop trigger if exists trg_notify_pharmacy_order_status_change on public.orders;
create trigger trg_notify_pharmacy_order_status_change
  after update of status on public.orders
  for each row when (old.status is distinct from new.status)
  execute function public.notify_pharmacy_order_status_change();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pharmacy_notifications') then
    alter publication supabase_realtime add table public.pharmacy_notifications;
  end if;
end $$;