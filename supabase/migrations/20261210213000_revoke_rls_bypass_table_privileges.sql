-- API roles should never have table-level privileges that bypass RLS
-- or allow schema-level object changes through exposed table endpoints.
-- Normal SELECT/INSERT/UPDATE/DELETE remain governed by existing grants and RLS.
REVOKE TRUNCATE, TRIGGER, REFERENCES
ON ALL TABLES IN SCHEMA public
FROM PUBLIC, anon, authenticated;
