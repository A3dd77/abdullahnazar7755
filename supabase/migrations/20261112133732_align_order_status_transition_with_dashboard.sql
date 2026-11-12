create or replace function public.admin_update_order_status(
  p_order_number text, p_status text, p_note text default null
)
returns boolean language plpgsql security definer set search_path = public
as $function$
declare
  v_order public.orders%rowtype;
  v_reservation record;
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  if p_status not in ('approved','processing','ready','out_for_delivery','delivered','rejected','cancelled') then raise exception 'invalid_order_status'; end if;
  select * into v_order from public.orders where order_number=p_order_number for update;
  if not found then raise exception 'order_not_found'; end if;
  if not (
    (v_order.status='pending' and p_status in ('approved','rejected','cancelled')) or
    (v_order.status='approved' and p_status in ('processing','cancelled')) or
    (v_order.status='processing' and p_status in ('ready','out_for_delivery','cancelled')) or
    (v_order.status='ready' and p_status in ('out_for_delivery','cancelled')) or
    (v_order.status='out_for_delivery' and p_status in ('delivered','cancelled'))
  ) then raise exception 'invalid_status_transition:%->%',v_order.status,p_status; end if;
  if p_status in ('rejected','cancelled') then
    for v_reservation in select product_id,quantity from public.stock_reservations where order_id=v_order.id and status='reserved' for update loop
      update public.inventory set reserved_qty=greatest(0,reserved_qty-v_reservation.quantity),updated_at=now() where product_id=v_reservation.product_id;
    end loop;
    update public.stock_reservations set status='released' where order_id=v_order.id and status='reserved';
  elsif p_status='delivered' then
    for v_reservation in select product_id,quantity from public.stock_reservations where order_id=v_order.id and status='reserved' for update loop
      update public.inventory set available_qty=greatest(0,available_qty-v_reservation.quantity),reserved_qty=greatest(0,reserved_qty-v_reservation.quantity),updated_at=now() where product_id=v_reservation.product_id;
    end loop;
    update public.stock_reservations set status='fulfilled' where order_id=v_order.id and status='reserved';
  end if;
  update public.orders set status=p_status,updated_at=now() where id=v_order.id;
  insert into public.audit_logs(actor_id,action,entity,entity_id,before_data,after_data)
  values(auth.uid(),'update_order_status','order',v_order.id::text,jsonb_build_object('status',v_order.status),jsonb_build_object('status',p_status,'note',p_note));
  return true;
end;
$function$;
revoke all on function public.admin_update_order_status(text,text,text) from public,anon;
grant execute on function public.admin_update_order_status(text,text,text) to authenticated;