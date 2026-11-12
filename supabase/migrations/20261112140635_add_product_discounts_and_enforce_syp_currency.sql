ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS discount_price numeric;

ALTER TABLE public.products
  DROP CONSTRAINT IF EXISTS products_discount_price_valid;

ALTER TABLE public.products
  ADD CONSTRAINT products_discount_price_valid
  CHECK (discount_price IS NULL OR (discount_price > 0 AND wholesale_price IS NOT NULL AND discount_price < wholesale_price));

ALTER TABLE public.orders ALTER COLUMN currency SET DEFAULT 'SYP';
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_currency_syp_only;
ALTER TABLE public.orders ADD CONSTRAINT orders_currency_syp_only CHECK (currency = 'SYP');

CREATE OR REPLACE FUNCTION public.create_order(
  p_pharmacy_id uuid, p_subtotal numeric, p_discount numeric DEFAULT 0,
  p_delivery_fee numeric DEFAULT 0, p_payment_method text DEFAULT 'credit'::text,
  p_notes text DEFAULT NULL::text, p_items jsonb DEFAULT '[]'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
declare
  v_order_id uuid; v_order_number text; v_item jsonb; v_product_id uuid;
  v_qty numeric; v_bonus numeric; v_price numeric; v_discount_price numeric; v_moq numeric;
  v_available numeric; v_reserved numeric; v_subtotal numeric := 0;
  v_discount numeric := coalesce(p_discount, 0); v_delivery_fee numeric := coalesce(p_delivery_fee, 0);
  v_total numeric; v_credit_limit numeric; v_current_balance numeric; v_credit_status text;
  v_pharmacy_status text; v_open_order_total numeric := 0; v_is_admin boolean := public.is_admin();
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_pharmacy_id is null then raise exception 'forbidden'; end if;
  if not v_is_admin and (public.my_pharmacy_id() is null or p_pharmacy_id <> public.my_pharmacy_id()) then raise exception 'forbidden'; end if;
  if jsonb_typeof(coalesce(p_items, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then raise exception 'empty_order'; end if;
  if v_discount < 0 or v_delivery_fee < 0 then raise exception 'invalid_adjustment'; end if;
  if not v_is_admin and (v_discount <> 0 or v_delivery_fee <> 0) then raise exception 'unauthorized_adjustment'; end if;
  if lower(coalesce(p_payment_method, 'credit')) <> 'credit' then raise exception 'unsupported_payment_method'; end if;

  select status into v_pharmacy_status from public.pharmacies where id = p_pharmacy_id for update;
  if not found or v_pharmacy_status <> 'active' then raise exception 'pharmacy_not_active'; end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    if nullif(v_item->>'product_id', '') is null then raise exception 'invalid_product_id'; end if;
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := (v_item->>'quantity')::numeric;
    v_bonus := coalesce(nullif(v_item->>'bonus_qty', '')::numeric, 0);
    if v_qty is null or v_qty <= 0 or v_bonus < 0 then raise exception 'invalid_quantity'; end if;
    if not v_is_admin and v_bonus <> 0 then raise exception 'unauthorized_bonus'; end if;

    select wholesale_price, discount_price, min_order_quantity into v_price, v_discount_price, v_moq
    from public.products where id = v_product_id and active = true for update;
    if not found then raise exception 'product_not_found:%', v_product_id; end if;
    if v_discount_price is not null and v_discount_price > 0 then
      if v_price is null or v_discount_price >= v_price then raise exception 'invalid_product_discount:%', v_product_id; end if;
      v_price := v_discount_price;
    end if;
    if v_price is null or v_price <= 0 then raise exception 'product_price_not_configured:%', v_product_id; end if;
    if v_qty < coalesce(v_moq, 1) then raise exception 'minimum_order_quantity:%', v_product_id; end if;

    select available_qty, reserved_qty into v_available, v_reserved from public.inventory where product_id = v_product_id for update;
    if not found then raise exception 'inventory_not_found:%', v_product_id; end if;
    if coalesce(v_available, 0) - coalesce(v_reserved, 0) < v_qty + v_bonus then raise exception 'insufficient_stock:%', v_product_id; end if;
    update public.inventory set reserved_qty = reserved_qty + v_qty + v_bonus, updated_at = now() where product_id = v_product_id;
    v_subtotal := v_subtotal + (v_price * v_qty);
  end loop;

  if v_discount > v_subtotal then raise exception 'discount_exceeds_subtotal'; end if;
  v_total := v_subtotal - v_discount + v_delivery_fee;
  if v_total <= 0 then raise exception 'invalid_order_total'; end if;
  select credit_limit, current_balance, status into v_credit_limit, v_current_balance, v_credit_status
  from public.credit_accounts where pharmacy_id = p_pharmacy_id for update;
  if not found then raise exception 'credit_account_missing'; end if;
  if v_credit_status <> 'active' then raise exception 'credit_account_blocked'; end if;
  select coalesce(sum(total), 0) into v_open_order_total from public.orders
  where pharmacy_id = p_pharmacy_id and status in ('pending','approved','processing','ready','out_for_delivery');
  if coalesce(v_current_balance, 0) + v_open_order_total + v_total > coalesce(v_credit_limit, 0) then raise exception 'credit_limit_exceeded'; end if;

  v_order_number := 'ORD-' || to_char(now(), 'YYMMDDHH24MISS') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
  insert into public.orders(order_number, pharmacy_id, status, currency, subtotal, discount, delivery_fee, total, credit_snapshot)
  values(v_order_number, p_pharmacy_id, 'pending', 'SYP', v_subtotal, v_discount, v_delivery_fee, v_total, coalesce(v_current_balance, 0))
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := (v_item->>'quantity')::numeric;
    v_bonus := coalesce(nullif(v_item->>'bonus_qty', '')::numeric, 0);
    select case when discount_price is not null and discount_price > 0 then discount_price else wholesale_price end
    into v_price from public.products where id = v_product_id;
    insert into public.order_items(order_id, product_id, requested_qty, approved_qty, unit_price, bonus_qty, subtotal)
    values(v_order_id, v_product_id, v_qty, 0, v_price, v_bonus, v_price * v_qty);
    insert into public.stock_reservations(order_id, product_id, quantity, status)
    values(v_order_id, v_product_id, v_qty + v_bonus, 'reserved');
  end loop;

  insert into public.audit_logs(actor_id, action, entity, entity_id, after_data)
  values(auth.uid(), 'create_order', 'order', v_order_id::text,
    jsonb_build_object('order_number', v_order_number, 'payment_method', p_payment_method,
      'notes', p_notes, 'subtotal', v_subtotal, 'total', v_total, 'currency', 'SYP'));
  return v_order_id;
end;
$function$;

REVOKE ALL ON FUNCTION public.create_order(uuid,numeric,numeric,numeric,text,text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(uuid,numeric,numeric,numeric,text,text,jsonb) TO authenticated;
