-- Keep public applications insert-only; pharmacy contact details must never be readable by anonymous users.
revoke all on table public.pharmacy_accreditation_requests from anon, public;
grant insert on public.pharmacy_accreditation_requests to anon;
grant insert, select, update on public.pharmacy_accreditation_requests to authenticated;
