create or replace function public.record_payment(
  p_invoice_id uuid,p_pharmacy_id uuid,p_amount numeric,p_method text,p_reference text default null
)
returns uuid language plpgsql security definer set search_path=public
as $function$
declare v_payment_id uuid; v_total numeric; v_paid numeric; v_balance numeric; v_balance_after numeric;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_invoice_id is null or p_pharmacy_id is null or p_amount is null or p_amount<=0 then raise exception 'invalid_payment'; end if;
  if nullif(trim(p_method),'') is null then raise exception 'payment_method_required'; end if;
  select total,coalesce(paid,0) into v_total,v_paid from public.invoices where id=p_invoice_id and pharmacy_id=p_pharmacy_id for update;
  if not found then raise exception 'invoice_not_found'; end if;
  v_balance:=greatest(0,v_total-v_paid);
  if p_amount>v_balance then raise exception 'payment_exceeds_balance'; end if;
  insert into public.payments(invoice_id,pharmacy_id,amount,currency,payment_method,reference)
  values(p_invoice_id,p_pharmacy_id,p_amount,'SYP',trim(p_method),p_reference) returning id into v_payment_id;
  update public.invoices set paid=coalesce(paid,0)+p_amount,status=case when coalesce(paid,0)+p_amount>=total then 'paid' else 'partially_paid' end where id=p_invoice_id;
  update public.credit_accounts set current_balance=greatest(0,current_balance-p_amount),updated_at=now()
    where pharmacy_id=p_pharmacy_id returning current_balance into v_balance_after;
  if not found then raise exception 'credit_account_not_found'; end if;
  insert into public.account_ledger(pharmacy_id,entry_type,reference_id,debit,credit,balance_after,currency,description)
  values(p_pharmacy_id,'payment',v_payment_id,0,p_amount,v_balance_after,'SYP','تحصيل دفعة');
  insert into public.audit_logs(actor_id,action,entity,entity_id,after_data)
  values(auth.uid(),'record_payment','payment',v_payment_id::text,jsonb_build_object('invoice_id',p_invoice_id,'pharmacy_id',p_pharmacy_id,'amount',p_amount,'method',trim(p_method),'reference',p_reference));
  return v_payment_id;
end;
$function$;
revoke all on function public.record_payment(uuid,uuid,numeric,text,text) from public,anon;
grant execute on function public.record_payment(uuid,uuid,numeric,text,text) to authenticated;