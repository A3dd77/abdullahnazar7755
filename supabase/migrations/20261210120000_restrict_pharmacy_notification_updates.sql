-- Restrict pharmacy users to changing only the read flag on their own notifications.
-- Row-level security continues to restrict which notification rows they can update.
REVOKE UPDATE ON TABLE public.pharmacy_notifications FROM authenticated;

GRANT UPDATE (is_read)
ON TABLE public.pharmacy_notifications
TO authenticated;
