-- Restrict pharmacy users to changing only the read flag on their own notifications.
-- Remove broad UPDATE grants from both API roles before granting the single allowed column.
-- RLS continues to restrict authenticated users to notifications belonging to their pharmacy.
REVOKE UPDATE ON TABLE public.pharmacy_notifications FROM anon, authenticated;

GRANT UPDATE (is_read)
ON TABLE public.pharmacy_notifications
TO authenticated;
