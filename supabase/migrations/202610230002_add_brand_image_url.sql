-- Store a public logo URL for each product's brand.
alter table public.products
  add column if not exists brand_image_url text;
