-- NEWMAX: product brand support for catalogue filtering and comparison
alter table public.products
  add column if not exists brand text;

create index if not exists products_brand_idx
  on public.products (brand);

-- Backfill legacy products so existing catalogue items remain filterable.
update public.products
set brand = manufacturer
where brand is null and manufacturer is not null;
