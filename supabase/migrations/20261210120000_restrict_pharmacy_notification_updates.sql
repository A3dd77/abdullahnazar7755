-- Pharmacy notifications are not a public resource.
REVOKE ALL PRIVILEGES ON TABLE public.pharmacy_notifications FROM anon;

-- Restrict signed-in pharmacy users to changing only the read flag on their own notifications.
-- Row-level security continues to restrict which notification rows they can update.
REVOKE UPDATE ON TABLE public.pharmacy_notifications FROM authenticated;

GRANT UPDATE (is_read)
ON TABLE public.pharmacy_notifications
TO authenticated;

-- This SECURITY DEFINER function is a trigger handler, not an RPC endpoint.
-- The trigger continues to invoke it without granting direct API execution rights.
REVOKE EXECUTE ON FUNCTION public.notify_pharmacy_order_status_change()
FROM PUBLIC, anon, authenticated;
