/* eslint-disable @typescript-eslint/no-explicit-any -- Supabase Edge Function responses are dynamic JSON payloads. */
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const MODEL_ID = "openai/gpt-oss-20b";
const MAX_MESSAGE_LENGTH = 4000;
const RATE_WINDOW_MINUTES = 1;
const RATE_LIMIT = 20;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
function textOf(payload: any): string {
  const c = payload?.choices?.[0]?.message?.content;
  return (typeof c === "string" ? c : Array.isArray(c) ? c.map((p: any) => p?.text || "").join("") : "").trim();
}
async function groq(apiKey: string, messages: Array<{role:string;content:string}>, budget: number) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL_ID, messages, temperature: 0.15, max_completion_tokens: budget }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof payload?.error?.message === "string" ? payload.error.message.slice(0, 220) : "Provider request failed";
    throw new Error("Groq HTTP " + response.status + ": " + message);
  }
  const content = textOf(payload);
  if (!content) throw new Error("Groq returned an empty completion.");
  return { content, usage: payload?.usage ?? {}, finishReason: payload?.choices?.[0]?.finish_reason ?? null };
}
const PROJECT_SCOPED_TABLES = new Set([
  "tasks","risks","schedule_activities","site_diaries","calendar_events",
  "project_budgets","project_costs","finance_transactions","expenses","invoices","payments","purchase_requests",
  "purchase_orders","boq_items","project_updates","equipment_assignments",
  "quality_issues","inventory_transactions",
]);

async function readRows(client: any, table: string, organizationId: string, projectIds: string[]) {
  const hasProjectId = !["equipment", "inventory_items", "purchase_order_items", "suppliers", "staff"].includes(table);
  const selectedFields = Array.from(new Set(["id", "organization_id", ...(hasProjectId ? ["project_id"] : []), ...(RECORD_FIELDS[table] ?? ["name", "title", "status"])]));
  let query = client.from(table).select(selectedFields.join(",")).eq("organization_id", organizationId).limit(90);

  // Purchase-order lines do not carry project_id. Resolve them through the
  // caller-visible purchase orders so VEA never mixes another project's lines
  // into the selected organisation/project context.
  if (table === "purchase_order_items") {
    if (!projectIds.length) return { available: true, records: [] };
    const { data: orders, error: orderError } = await client.from("purchase_orders")
      .select("id").eq("organization_id", organizationId).in("project_id", projectIds).limit(90);
    if (orderError) return { available: false, reason: "not returned by the caller's current permissions", records: [] };
    const orderIds = (orders ?? []).map((order: any) => order.id).filter((id: unknown): id is string => typeof id === "string");
    if (!orderIds.length) return { available: true, records: [] };
    query = query.in("purchase_order_id", orderIds);
  } else if (PROJECT_SCOPED_TABLES.has(table)) {
    if (!projectIds.length) return { available: true, records: [] };
    query = query.in("project_id", projectIds);
  }
  const { data, error } = await query;
  return error ? { available: false, reason: "not returned by the caller's current permissions", records: [] } : { available: true, records: data ?? [] };
}

const RECORD_FIELDS: Record<string, string[]> = {
  tasks: ["title","status","priority","due_date","assigned_to"],
  risks: ["title","category","likelihood","impact","status","mitigation_plan"],
  schedule_activities: ["activity_code","name","status","progress_percent","planned_start","planned_finish","actual_finish","is_milestone"],
  site_diaries: ["diary_date","site_conditions","work_performed","labour_count","plant_equipment","materials_delivered","delays_disruptions","safety_observations"],
  calendar_events: ["title","event_type","start_at","end_at","location"],
  project_updates: ["title","progress_percent","content"],
  project_budgets: ["description","budget_amount","committed_amount","actual_amount","forecast_amount"],
  project_costs: ["cost_type","description","amount","cost_date","reference_type","reference_id"],
  finance_transactions: ["transaction_type","amount","transaction_date","reference_type","reference_id","description"],
  expenses: ["expense_number","category","amount","expense_date","payment_status"],
  invoices: ["invoice_number","status","due_date","total_amount"],
  payments: ["payment_reference","amount","payment_date","status"],
  boq_items: ["item_code","description","quantity","unit","unit_rate","total_amount","status"],
  purchase_requests: ["request_number","description","status","required_date","estimated_amount"],
  purchase_orders: ["po_number","purchase_request_id","supplier_id","status","expected_delivery_date","total_amount"],
  purchase_order_items: ["purchase_order_id","boq_item_id","description","quantity","unit","unit_price","total_price"],
  suppliers: ["name","supplier_code","status","payment_terms"],
  inventory_items: ["name","category","quantity_on_hand","reorder_level","unit_cost","status"],
  inventory_transactions: ["transaction_type","quantity","unit_cost","created_at"],
  equipment_assignments: ["equipment_id","staff_id","assigned_at","returned_at"],
  equipment: ["equipment_code","name","category","status"],
  staff: ["employee_number","first_name","last_name","job_title","employment_status"],
  quality_issues: ["title","severity","status","corrective_action","due_date"],
};
function compactRecord(row: any, table: string) {
  const compact: Record<string, unknown> = {};
  if (row?.id) compact.id = row.id;
  if (row?.project_id) compact.project_id = row.project_id;
  for (const key of RECORD_FIELDS[table] ?? ["name","title","status"]) {
    const value = row?.[key];
    if (value === undefined || value === null) continue;
    compact[key] = typeof value === "string" ? value.slice(0, 40) : value;
  }
  return compact;
}
Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "A valid BuildFlow user session is required." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const groqApiKey = Deno.env.get("GROQ_API_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) return json({ error: "The VEA data service is not configured." }, 503);
  if (!groqApiKey) return json({ error: "The VEA model provider is not configured. Add GROQ_API_KEY to Development Edge Function secrets." }, 503);

  let body: { message?: unknown; conversation_id?: unknown };
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const suppliedConversationId = typeof body.conversation_id === "string" ? body.conversation_id : null;
  if (!message || message.length > MAX_MESSAGE_LENGTH) return json({ error: "Enter a message between 1 and " + MAX_MESSAGE_LENGTH + " characters." }, 400);

  const token = authorization.slice("Bearer ".length).trim();
  const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Your BuildFlow session is invalid or has expired." }, 401);

  const contextResponse = await fetch(supabaseUrl.replace(/\/$/, "") + "/functions/v1/vea-context", {
    method: "POST", headers: { "Authorization": authorization, "apikey": anonKey, "Content-Type": "application/json" }, body: JSON.stringify({}),
  });
  const context = await contextResponse.json().catch(() => null) as Record<string, any> | null;
  if (!contextResponse.ok || !context || context.source !== "buildflow_live") return json({ error: context?.error || "Unable to verify your organisation context." }, contextResponse.status || 403);
  if (!context.organization_id || context.user_id !== authData.user.id) return json({ error: "The authenticated organisation context could not be verified." }, 403);

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const organizationId = String(context.organization_id), userId = authData.user.id;
  const since = new Date(Date.now() - RATE_WINDOW_MINUTES * 60000).toISOString();
  const { count, error: rateError } = await admin.from("vea_agent_runs").select("id", { count: "exact", head: true }).eq("organization_id", organizationId).eq("requested_by", userId).gte("created_at", since);
  if (rateError) return json({ error: "Unable to verify the assistant usage limit." }, 503);
  if ((count ?? 0) >= RATE_LIMIT) return json({ error: "You've reached the short-term VEA message limit. Please wait a minute and try again." }, 429);

  let conversation: any;
  if (suppliedConversationId) {
    const { data, error } = await admin.from("vea_conversations").select("id,title,status").eq("id", suppliedConversationId).eq("organization_id", organizationId).eq("created_by", userId).maybeSingle();
    if (error || !data) return json({ error: "That conversation is unavailable to this account." }, 404);
    if (data.status !== "open") return json({ error: "This conversation is no longer open." }, 409);
    conversation = data;
  } else {
    const { data, error } = await admin.from("vea_conversations").insert({ organization_id: organizationId, created_by: userId, title: message.slice(0,72), status: "open", context: { source: "vea-chat", mode: "read_only", orchestration: "single_main_vea", specialists_paused: true } }).select("id,title,status").single();
    if (error || !data) return json({ error: "Unable to start a VEA conversation." }, 500);
    conversation = data;
  }
  const conversationId = conversation.id;
  const { error: userMessageError } = await admin.from("vea_messages").insert({ organization_id: organizationId, conversation_id: conversationId, sender_type: "user", sender_user_id: userId, content: message, metadata: { source: "vea-chat-ui" } });
  if (userMessageError) return json({ error: "Unable to save your message." }, 500);

  const { data: parentRun, error: parentError } = await admin.from("vea_agent_runs").insert({
    organization_id: organizationId, conversation_id: conversationId, requested_by: userId, agent_key: "executive_orchestrator", status: "running",
    input_summary: message.slice(0,240), model_id: MODEL_ID, started_at: new Date().toISOString(),
    metadata: { orchestration: "single_main_vea", specialists_paused: true, read_only: true, writes_enabled: false },
  }).select("id").single();
  if (parentError || !parentRun) return json({ error: "Unable to record the VEA orchestration run." }, 500);

  const baseProjects = Array.isArray(context.projects) ? context.projects : [];
  const projectIds = baseProjects.map((p: any) => p?.id).filter((id: unknown): id is string => typeof id === "string");
  // All supplementary reads use the caller's JWT and RLS; service-role access is never used for business context.
  const tableNames = ["tasks","risks","schedule_activities","site_diaries","calendar_events","project_budgets","project_costs","finance_transactions","expenses","invoices","payments","purchase_requests","purchase_orders","purchase_order_items","suppliers","inventory_items","inventory_transactions","boq_items","project_updates","equipment","equipment_assignments","staff","quality_issues"];
  const extraPairs = await Promise.all(tableNames.map(async table => [table, await readRows(userClient, table, organizationId, projectIds)] as const));
  const extra: Record<string, unknown> = Object.fromEntries(extraPairs);
  // Temporary stable mode: keep VEA as one authenticated executive assistant.
  // Specialist orchestration remains in the codebase but is not invoked until provider
  // reliability and context sizing are repaired and separately accepted.
  const mainContext: Record<string, any> = {
    organisation_summary: context.summary ?? {},
    authorised_projects: baseProjects.map((p: any) => ({
      id: p.id, name: p.name, status: p.status ?? null,
      health: p.health_status ?? null, progress: p.progress_percent ?? null,
      expected_completion: p.expected_completion_date ?? null,
    })),
    live_records: {},
    coverage_note: "Only records returned by authenticated organisation-scoped queries are included. Missing or empty data is not proof that no activity exists. No specialist-agent analysis has been run.",
  };
  const contextTables = ["tasks","risks","schedule_activities","site_diaries","calendar_events","project_budgets","project_costs","finance_transactions","expenses","invoices","payments","purchase_requests","purchase_orders","purchase_order_items","boq_items","project_updates","equipment","equipment_assignments","staff","inventory_items","inventory_transactions","suppliers","quality_issues"];
  for (const table of contextTables) {
    const source: any = extra[table];
    mainContext.live_records[table] = {
      available: !!source?.available,
      records: (source?.records ?? []).slice(0, 3).map((row: any) => compactRecord(row, table)),
      additional_records_omitted: Math.max(0, (source?.records?.length ?? 0) - 3),
    };
  }
  let mainContextText = JSON.stringify(mainContext);
  while (mainContextText.length > 5600) {
    let reduced = false;
    for (const table of contextTables) {
      const rows = mainContext.live_records[table]?.records;
      if (rows?.length > 1) { rows.pop(); reduced = true; break; }
    }
    if (!reduced) break;
    mainContextText = JSON.stringify(mainContext);
  }
  const mainSystem = "You are BuildFlow VEA, a single read-only executive assistant for a construction organisation. Answer the user directly using only the authenticated live organisation context below. Do not claim separate specialist agents ran. Do not use a markdown table. Do not generate the project register; a complete verified register will be appended by the application. Give short sections for delivery concerns, financial exposure, procurement, operational priorities, five ranked executive priorities, and missing data. Treat the supplied authorised_projects list as the only project set you may discuss. Do not claim it is complete or invent an expected project count; the application appends the verified project register and any coverage mismatch. Never claim a listed project is inaccessible or missing. Do not claim projects outside this list were reviewed. Do not infer On-track or zero exposure from missing data. Explicitly distinguish No recorded issues found from Not enough data to assess. Keep the full answer concise but complete (roughly 180-260 words excluding the appended project register). Never invent figures or records. Treat project_costs and finance_transactions as separate source records; do not add them to expenses, payments or invoices unless unique references establish that the records are non-overlapping. Do not double-count financial exposure. Do not perform writes, approvals or external actions. LIVE CONTEXT: " + mainContextText;
  let mainResult: any;
  let mainError = "";
  for (let attempt = 0; attempt < 2 && !mainResult; attempt++) {
    try {
      mainResult = await groq(groqApiKey, [
        { role: "system", content: mainSystem + (attempt ? " Keep the response concise and complete." : "") },
        { role: "user", content: message.slice(0, 1600) },
      ], attempt ? 2000 : 1600);
    } catch (e) {
      mainError = e instanceof Error ? e.message.slice(0, 220) : "The model did not return a usable answer.";
      if (!attempt) await new Promise(resolve => setTimeout(resolve, 2500));
    }
  }
  if (!mainResult) {
    const detail = "Main VEA could not obtain a usable model completion: " + mainError;
    await admin.from("vea_agent_runs").update({ status: "failed", completed_at: new Date().toISOString(), output_summary: detail, metadata: { orchestration: "single_main_vea", specialists_paused: true, read_only: true } }).eq("id", parentRun.id).eq("organization_id", organizationId);
    await admin.from("vea_audit_events").insert({ organization_id: organizationId, actor_type: "agent", event_key: "vea.main_completion.failed", resource_type: "vea_agent_run", resource_id: parentRun.id, outcome: "failed", details: { error: mainError, specialists_paused: true } });
    return json({ error: detail, conversation_id: conversationId, run_id: parentRun.id, failure_stage: "main_vea" }, 502);
  }
  const projectRegister = baseProjects.map((project: any, index: number) => {
    const name = String(project.name ?? "Unnamed project").slice(0, 120);
    const status = project.status ?? "Not recorded";
    const health = project.health_status ?? "Not recorded";
    const progress = project.progress_percent == null ? "Not recorded" : String(project.progress_percent) + "%";
    const completion = project.expected_completion_date ?? "Not recorded";
    return (index + 1) + ". " + name + " — status: " + status + "; health: " + health + "; progress: " + progress + "; expected completion: " + completion + ".";
  }).join("\n");
  const expectedProjectCount = Number(context.summary?.projects);
  const projectCoverageWarning = Number.isFinite(expectedProjectCount) && expectedProjectCount > baseProjects.length
    ? "\n\n*Coverage warning: the authenticated context reports " + expectedProjectCount + " projects, but only " + baseProjects.length + " project records were returned. The register may be incomplete because of access rules or query limits; do not treat it as a complete portfolio.*"
    : "";
  const incompleteAnalysis = mainResult.finishReason === "length" ? "\n\n*Warning: the model reached its response limit; some narrative analysis may be incomplete. The project register below is generated separately from the authenticated live project list.*" : "";
  const mainReply = mainResult.content + "\n\n**Verified project register (live, RLS-scoped; " + baseProjects.length + " projects returned):**\n" + (projectRegister || "No projects were returned by the authenticated project query.") + projectCoverageWarning + incompleteAnalysis + "\n\n*Note: VEA is currently operating in single-assistant mode. Specialist agents are paused; their separate analysis is not included.*";
  const { error: mainSaveError } = await admin.from("vea_messages").insert({
    organization_id: organizationId, conversation_id: conversationId, sender_type: "agent",
    sender_user_id: null, agent_key: "executive", content: mainReply,
    metadata: { model_id: MODEL_ID, orchestration: "single_main_vea", specialists_paused: true, read_only: true, writes_enabled: false, usage: mainResult.usage, finish_reason: mainResult.finishReason },
  });
  if (mainSaveError) return json({ error: "The VEA response was generated but could not be saved." }, 500);
  await admin.from("vea_agent_runs").update({
    status: "completed", completed_at: new Date().toISOString(), output_summary: mainReply.slice(0, 500),
    input_tokens: mainResult.usage?.prompt_tokens ?? null, output_tokens: mainResult.usage?.completion_tokens ?? null,
    metadata: { orchestration: "single_main_vea", specialists_paused: true, read_only: true, writes_enabled: false },
  }).eq("id", parentRun.id).eq("organization_id", organizationId);
  await admin.from("vea_conversations").update({
    updated_at: new Date().toISOString(),
    context: { source: "vea-chat", mode: "read_only", last_model_id: MODEL_ID, orchestration: "single_main_vea", specialists_paused: true },
  }).eq("id", conversationId).eq("organization_id", organizationId);
  await admin.from("vea_audit_events").insert({
    organization_id: organizationId, actor_type: "agent", event_key: "vea.main.completed",
    resource_type: "vea_agent_run", resource_id: parentRun.id, outcome: "allowed",
    details: { model_id: MODEL_ID, orchestration: "single_main_vea", specialists_paused: true, read_only: true, writes_enabled: false },
  });
  return json({
    conversation_id: conversationId, run_id: parentRun.id, agent_key: "executive",
    agent_name: "BuildFlow VEA", model_id: MODEL_ID, reply: mainReply,
    specialists: [], permissions: { mode: "read_only", writes_enabled: false, approval_actions_enabled: false },
  });

});
