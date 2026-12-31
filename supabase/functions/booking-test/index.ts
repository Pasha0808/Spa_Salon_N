// Private dashboard test only. Never put the admin key in the site.
import { email, messages, parse } from "../_shared/forms.ts";
import { timingSafeEqual } from "node:crypto";

function authorized(headers: Headers) {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  const encoder = new TextEncoder();
  function matches(value: string | null, key?: string) {
    if (!value || !key) return false;
    const a = encoder.encode(value);
    const b = encoder.encode(key);
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const bearer = headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  return matches(bearer || null, legacy) || matches(headers.get("apikey"), keys.default);
}

export async function handle(req: Request) {
  const fail = (status: number, error: string) => Response.json({ error }, { status });
  if (req.method !== "POST") return fail(405, "Use POST");
  if (!authorized(req.headers)) return fail(403, "Dashboard access required");
  const key = Deno.env.get("RESEND_API_KEY")?.trim();
  const inbox = Deno.env.get("BOOKING_TEST_TO")?.trim();
  if (!key || !inbox || !email.test(inbox)) return fail(503, "Check test secrets");
  const request = parse(await req.json().catch(() => null));
  if (!request) return fail(400, "Check form subject and fields");

  // Keep both test copies together and deduplicate identical retries for 24 hours.
  const body = JSON.stringify(messages(request, inbox));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
  const id = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  try {
    const result = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        "Idempotency-Key": "form-test/" + id,
      },
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) return fail(502, "Resend returned " + result.status);
    const { data } = await result.json();
    if (data?.length === 2 && data[0]?.id && data[1]?.id) {
      return Response.json({ accepted: true, staff: data[0].id, confirmation: data[1].id });
    }
  } catch { /* Keep provider responses and credentials out of the logs. */ }
  return fail(502, "Check Resend activity before retrying");
}

export default { fetch: handle };
