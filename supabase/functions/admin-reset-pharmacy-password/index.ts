import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = req.headers.get("Authorization");
  if (!url || !anon || !service) return json({ error: "server_configuration_missing" }, 500);
  if (!authorization?.startsWith("Bearer ")) return json({ error: "unauthorized" }, 401);
  const caller = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const token = authorization.slice(7);
    const { data: authData, error: authError } = await caller.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "unauthorized" }, 401);
    const { data: profile } = await admin.from("profiles").select("role").eq("id", authData.user.id).maybeSingle();
    if (profile?.role !== "admin") return json({ error: "admin_only" }, 403);
    const body = await req.json();
    const pharmacyId = String(body.pharmacy_id || "");
    const password = String(body.password || "");
    if (!pharmacyId || password.length < 10) return json({ error: "invalid_input" }, 400);
    const { data: pharmacy, error: pharmacyError } = await admin.from("pharmacies").select("profile_id,status").eq("id", pharmacyId).maybeSingle();
    if (pharmacyError || !pharmacy?.profile_id || pharmacy.status !== "active") return json({ error: "active_pharmacy_account_not_found" }, 404);
    const { error: updateError } = await admin.auth.admin.updateUserById(pharmacy.profile_id, { password });
    if (updateError) return json({ error: "password_update_failed", message: updateError.message }, 400);
    return json({ success: true });
  } catch (error) {
    return json({ error: "unexpected_error", message: error instanceof Error ? error.message : "unknown_error" }, 500);
  }
});