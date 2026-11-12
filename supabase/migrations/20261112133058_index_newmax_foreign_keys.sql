create index if not exists idx_accreditation_requests_approved_by on public.pharmacy_accreditation_requests (approved_by);
create index if not exists idx_accreditation_requests_pharmacy_id on public.pharmacy_accreditation_requests (pharmacy_id);
create index if not exists idx_site_settings_updated_by on public.site_settings (updated_by);