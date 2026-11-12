create or replace function public.admin_change_credit_limit(
  p_pharmacy_id uuid,p_new_limit numeric,p_reason_type public.credit_change_reason,p_reason_text text
)
returns boolean language plpgsql security definer set search_path=public
as $function$
declare v_old_limit numeric;
begin
  if not public.is_admin() then raise exception 'admin_only'; end if;
  if p_new_limit is null or p_new_limit<0 then raise exception 'invalid_credit_limit'; end if;
  if nullif(trim(p_reason_text),'') is null then raise exception 'reason_required'; end if;
  select credit_limit into v_old_limit from public.credit_accounts where pharmacy_id=p_pharmacy_id for update;
  if not found then raise exception 'credit_account_not_found'; end if;
  if p_new_limit>=v_old_limit then raise exception 'credit_limit_reduction_only'; end if;
  update public.credit_accounts set credit_limit=p_new_limit,updated_at=now() where pharmacy_id=p_pharmacy_id;
  insert into public.credit_limit_history(pharmacy_id,old_limit,new_limit,reason_type,reason_text,changed_by)
  values(p_pharmacy_id,v_old_limit,p_new_limit,p_reason_type,trim(p_reason_text),auth.uid());
  if p_reason_type='guarantee_withdrawal' then
    update public.guarantees set withdrawn_amount=amount,status='withdrawn',withdrawal_reason=trim(p_reason_text),withdrawn_at=now()
    where pharmacy_id=p_pharmacy_id and status in ('active','partially_withdrawn');
  end if;
  insert into public.audit_logs(actor_id,action,entity,entity_id,before_data,after_data)
  values(auth.uid(),'change_credit_limit','pharmacy',p_pharmacy_id::text,
    jsonb_build_object('credit_limit',v_old_limit),
    jsonb_build_object('credit_limit',p_new_limit,'reason_type',p_reason_type,'reason_text',trim(p_reason_text)));
  return true;
end;
$function$;
revoke all on function public.admin_change_credit_limit(uuid,numeric,public.credit_change_reason,text) from public,anon;
grant execute on function public.admin_change_credit_limit(uuid,numeric,public.credit_change_reason,text) to authenticated;