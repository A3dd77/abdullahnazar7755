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
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: "server_configuration_missing" }, 500);
  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "unauthorized" }, 401);
  const token = authorization.slice(7);
  const caller = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const { data: authData, error: authError } = await caller.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "unauthorized" }, 401);
    const { data: callerProfile, error: callerProfileError } = await admin.from("profiles").select("role").eq("id", authData.user.id).maybeSingle();
    if (callerProfileError || callerProfile?.role !== "admin") return json({ error: "admin_only" }, 403);
    const body = await req.json();
    const requestId = String(body.request_id || "");
    const password = String(body.password || "");
    const creditLimit = Number(body.credit_limit);
    if (!requestId || password.length < 10 || !Number.isFinite(creditLimit) || creditLimit < 0) return json({ error: "invalid_input" }, 400);
    const { data: request, error: requestError } = await admin.from("pharmacy_accreditation_requests").select("*").eq("id", requestId).eq("status", "pending").maybeSingle();
    if (requestError || !request) return json({ error: "request_not_pending" }, 409);
    if (!request.email) return json({ error: "pharmacy_email_required" }, 400);
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: request.email, password, email_confirm: true,
      user_metadata: { full_name: request.pharmacist_name },
    });
    if (createError || !created.user) return json({ error: "auth_user_creation_failed", message: createError?.message || "لم يتم إنشاء المستخدم" }, 400);
    const userId = created.user.id;
    let pharmacyId: string | null = null;
    try {
      const { error: profileError } = await admin.from("profiles").insert({
        id: userId, full_name: request.pharmacist_name, phone: request.phone, role: "pharmacy",
      });
      if (profileError) throw profileError;
      const { data: approval, error: approvalError } = await caller.rpc("approve_pharmacy_accreditation_request", {
        p_request_id: requestId, p_credit_limit: creditLimit,
      });
      if (approvalError || !approval?.id) throw approvalError || new Error("approval_failed");
      pharmacyId = approval.id;
      const { error: linkError } = await admin.from("pharmacies").update({ profile_id: userId }).eq("id", pharmacyId);
      if (linkError) throw linkError;
      return json({ success: true, pharmacy_id: pharmacyId, customer_code: approval.customer_code, email: request.email });
    } catch (error) {
      if (pharmacyId) {
        await admin.from("credit_accounts").delete().eq("pharmacy_id", pharmacyId);
        await admin.from("pharmacies").delete().eq("id", pharmacyId);
        await admin.from("pharmacy_accreditation_requests").update({
          status: "pending", pharmacy_id: null, approved_by: null, approved_at: null,
        }).eq("id", requestId);
      }
      await admin.from("profiles").delete().eq("id", userId);
      await admin.auth.admin.deleteUser(userId);
      return json({ error: "approval_failed", message: error instanceof Error ? error.message : "unknown_error" }, 500);
    }
  } catch (error) {
    return json({ error: "unexpected_error", message: error instanceof Error ? error.message : "unknown_error" }, 500);
  }
});